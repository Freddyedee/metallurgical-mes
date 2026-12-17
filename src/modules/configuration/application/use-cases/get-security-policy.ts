/**
 * Caso de uso GetSecurityPolicy (E3.6).
 *
 * Trazabilidad: RF-006 / CU-006 (corte mínimo, regla I-15), RF-002 / CU-002 (I-12),
 * RF-007 (ACCESS_DENIED vía Identity; sin evento de lectura en E3.6 según D4);
 * DA-002, DA-004, DA-005, DA-006, DA-007, DA-008;
 * IDENTITY_ACCESS_DESIGN.md v0.3 §8.1; Issue #2 (D4, D6, C-02, C-03, C-04, C-07);
 * T-ID-32, T-ID-33, T-ID-39.
 */
import {
  isAuthorizationRejection,
  isRoleCode,
  type AuthorizationService,
} from "@/modules/identity/ports/inbound/authorization-service";
import {
  SECURITY_POLICY_TARGET_ID,
  createSecurityPolicySnapshot,
  type ConfigurationSecurityPolicyReader,
} from "../../ports/outbound/configuration-security-policy-reader";
import { toSecurityPolicyDto, type SecurityPolicyDto } from "../dto/security-policy.dto";
import { ConfigurationApplicationError } from "../errors/configuration-application-error";

export interface GetSecurityPolicyInput {
  readonly sessionId: string;
}

export interface GetSecurityPolicyDependencies {
  readonly authorizationService: AuthorizationService;
  readonly securityPolicyReader: ConfigurationSecurityPolicyReader;
}

const UNAUTHENTICATED_MESSAGE = "Sesión inválida o no autenticada";
const FORBIDDEN_READ_MESSAGE = "El actor no tiene autorización para consultar la política de seguridad";
const AUTHORIZATION_FAILURE_MESSAGE = "No fue posible verificar la autorización de la solicitud";
const POLICY_READ_FAILURE_MESSAGE = "No fue posible obtener una política de seguridad vigente válida";

export class GetSecurityPolicy {
  private readonly authorizationService: AuthorizationService;
  private readonly securityPolicyReader: ConfigurationSecurityPolicyReader;

  constructor(dependencies: GetSecurityPolicyDependencies) {
    this.authorizationService = dependencies.authorizationService;
    this.securityPolicyReader = dependencies.securityPolicyReader;
  }

  async execute(input: GetSecurityPolicyInput): Promise<SecurityPolicyDto> {
    const sessionId =
      typeof input === "object" && input !== null && typeof input.sessionId === "string"
        ? input.sessionId
        : "";

    await this.authorizeRead(sessionId);

    const snapshot = await this.readValidatedSnapshot();
    return toSecurityPolicyDto(snapshot.policy);
  }

  private async authorizeRead(sessionId: string): Promise<void> {
    let verifiedActor;
    try {
      verifiedActor = await this.authorizationService.authorize({
        sessionId,
        permission: "security.policy.read",
        targetId: SECURITY_POLICY_TARGET_ID,
      });
    } catch (error) {
      if (isAuthorizationRejection(error)) {
        if (error.code === "UNAUTHENTICATED") {
          throw new ConfigurationApplicationError("UNAUTHENTICATED", UNAUTHENTICATED_MESSAGE);
        }
        throw new ConfigurationApplicationError("FORBIDDEN", FORBIDDEN_READ_MESSAGE);
      }
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        AUTHORIZATION_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }

    if (
      typeof verifiedActor !== "object" ||
      verifiedActor === null ||
      typeof verifiedActor.actorId !== "string" ||
      verifiedActor.actorId.trim().length === 0 ||
      !isRoleCode(verifiedActor.actorRole)
    ) {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        AUTHORIZATION_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }
  }

  private async readValidatedSnapshot() {
    try {
      const rawSnapshot = await this.securityPolicyReader.readCurrent();
      return createSecurityPolicySnapshot(rawSnapshot);
    } catch {
      throw new ConfigurationApplicationError(
        "DEPENDENCY_FAILURE",
        POLICY_READ_FAILURE_MESSAGE,
        undefined,
        "CONFIRMED_FAILURE",
      );
    }
  }
}
