import { InMemorySecurityPolicyStore } from "../fakes/in-memory-security-policy-store";
import { describeSecurityPolicyStoreContract } from "./security-policy-store.contract";

describeSecurityPolicyStoreContract("InMemorySecurityPolicyStore", () => {
  const store = new InMemorySecurityPolicyStore();

  return {
    reader: store,
    writer: store,
    readCommittedAuditEvents: async () => store.committedAuditEvents,
    simulateNextPolicyWriteFailure: () => store.failNextPolicyWrite(),
    simulateNextAuditWriteFailure: () => store.failNextAuditWrite(),
    simulateNextConfirmedCommitFailure: () => store.failNextCommitConfirmed(),
  };
});
