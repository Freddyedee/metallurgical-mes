import type { CredentialService } from "@/modules/identity/ports/outbound/credential-service";

export class InMemoryCredentialService implements CredentialService {
  private readonly passwords = new Map<string, string>();
  private readonly verificationCalls: string[] = [];

  setPassword(userId: string, plainPassword: string): void {
    this.passwords.set(userId, plainPassword);
  }

  async provisionPassword(userId: string, plainPassword: string): Promise<void> {
    this.passwords.set(userId, plainPassword);
  }

  get verifiedUserIds(): readonly string[] {
    return Object.freeze([...this.verificationCalls]);
  }

  async verifyPassword(userId: string, plainPassword: string): Promise<boolean> {
    this.verificationCalls.push(userId);
    const stored = this.passwords.get(userId);
    return stored !== undefined && stored === plainPassword;
  }

  async verifyAgainstDummy(): Promise<void> {
    // No-op en el doble de memoria.
  }
}
