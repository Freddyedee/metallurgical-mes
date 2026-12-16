import {
  DEFAULT_LOCKOUT_POLICY_CONFIG,
  createLockoutPolicyConfig,
  type LockoutPolicyConfig,
} from "@/modules/identity/domain/lockout-policy";
import type { SecurityPolicyReader } from "@/modules/identity/ports/outbound/security-policy-reader";

export class InMemorySecurityPolicyReader implements SecurityPolicyReader {
  private currentPolicy: LockoutPolicyConfig = DEFAULT_LOCKOUT_POLICY_CONFIG;

  setLockoutPolicy(policy: LockoutPolicyConfig): void {
    this.currentPolicy = createLockoutPolicyConfig(policy);
  }

  async getLockoutPolicy(): Promise<LockoutPolicyConfig> {
    return this.currentPolicy;
  }
}
