import {
  randomBytes,
  scrypt as nodeScrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { getActivePrismaClient } from "@/infrastructure/database/prisma-transaction-context";
import type { CredentialService } from "@/modules/identity/ports/outbound/credential-service";

/**
 * Parámetros OWASP aprobados en E4 (D1 / C-E4-01):
 * - N = 2^16 (65536), r = 8, p = 2
 * - clave derivada de 64 bytes
 * - sal aleatoria única de 16 bytes por credencial
 * - maxmem explícito de 128 MiB (supera el límite por defecto de 32 MiB de Node.js)
 */
export const SCRYPT_PARAMS = Object.freeze({
  N: 65536,
  r: 8,
  p: 2,
  keylen: 64,
  saltBytes: 16,
  maxmem: 128 * 1024 * 1024,
});

function deriveScrypt(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    nodeScrypt(password, salt, keylen, options, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey);
    });
  });
}

/**
 * Adaptador PostgreSQL/Prisma de `CredentialService` basado en `node:crypto` `scrypt`.
 *
 * Nunca expone hashes, sales ni parámetros internos al dominio ni a la aplicación.
 * Incluye verificación contra un hash señuelo precalculado en memoria para mitigar
 * diferencias temporales cuando una cuenta no existe, está inactiva o bloqueada (C-E4-02).
 */
export class ScryptPrismaCredentialService implements CredentialService {
  private dummyMaterialPromise: Promise<{ salt: Buffer; hash: Buffer }> | null = null;

  constructor(private readonly prisma: PrismaClient) {}

  async provisionPassword(userId: string, plainPassword: string): Promise<void> {
    const db = getActivePrismaClient(this.prisma);
    const normalizedPassword = plainPassword.normalize("NFC");
    const salt = randomBytes(SCRYPT_PARAMS.saltBytes);
    const derived = await deriveScrypt(normalizedPassword, salt, SCRYPT_PARAMS.keylen, {
      N: SCRYPT_PARAMS.N,
      r: SCRYPT_PARAMS.r,
      p: SCRYPT_PARAMS.p,
      maxmem: SCRYPT_PARAMS.maxmem,
    });

    await db.userCredential.upsert({
      where: { userId },
      create: {
        userId,
        algorithm: "scrypt",
        passwordHash: derived.toString("hex"),
        passwordSalt: salt.toString("hex"),
        scryptN: SCRYPT_PARAMS.N,
        scryptR: SCRYPT_PARAMS.r,
        scryptP: SCRYPT_PARAMS.p,
      },
      update: {
        algorithm: "scrypt",
        passwordHash: derived.toString("hex"),
        passwordSalt: salt.toString("hex"),
        scryptN: SCRYPT_PARAMS.N,
        scryptR: SCRYPT_PARAMS.r,
        scryptP: SCRYPT_PARAMS.p,
      },
    });
  }

  async verifyPassword(userId: string, plainPassword: string): Promise<boolean> {
    const db = getActivePrismaClient(this.prisma);
    const record = await db.userCredential.findUnique({
      where: { userId },
      select: {
        algorithm: true,
        passwordHash: true,
        passwordSalt: true,
        scryptN: true,
        scryptR: true,
        scryptP: true,
      },
    });

    if (!record || record.algorithm !== "scrypt") {
      await this.verifyAgainstDummy(plainPassword);
      return false;
    }

    const salt = Buffer.from(record.passwordSalt, "hex");
    const expectedHash = Buffer.from(record.passwordHash, "hex");
    const normalizedPassword = plainPassword.normalize("NFC");

    const derived = await deriveScrypt(normalizedPassword, salt, expectedHash.length, {
      N: record.scryptN,
      r: record.scryptR,
      p: record.scryptP,
      maxmem: SCRYPT_PARAMS.maxmem,
    });

    if (derived.length !== expectedHash.length) {
      return false;
    }

    return timingSafeEqual(derived, expectedHash);
  }

  async verifyAgainstDummy(plainPassword: string): Promise<void> {
    const dummy = await this.getDummyMaterial();
    const normalizedPassword = plainPassword.normalize("NFC");
    const derived = await deriveScrypt(normalizedPassword, dummy.salt, dummy.hash.length, {
      N: SCRYPT_PARAMS.N,
      r: SCRYPT_PARAMS.r,
      p: SCRYPT_PARAMS.p,
      maxmem: SCRYPT_PARAMS.maxmem,
    });
    if (derived.length === dummy.hash.length) {
      timingSafeEqual(derived, dummy.hash);
    }
  }

  private getDummyMaterial(): Promise<{ salt: Buffer; hash: Buffer }> {
    if (!this.dummyMaterialPromise) {
      this.dummyMaterialPromise = (async () => {
        const salt = randomBytes(SCRYPT_PARAMS.saltBytes);
        const secret = randomBytes(32).toString("hex");
        const hash = await deriveScrypt(secret, salt, SCRYPT_PARAMS.keylen, {
          N: SCRYPT_PARAMS.N,
          r: SCRYPT_PARAMS.r,
          p: SCRYPT_PARAMS.p,
          maxmem: SCRYPT_PARAMS.maxmem,
        });
        return { salt, hash };
      })();
    }
    return this.dummyMaterialPromise;
  }
}
