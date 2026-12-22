import { LoggingCriticalEventPublisher } from "@/modules/integration/adapters/outbound/logging-critical-event-publisher";
import { runCriticalEventPublisherContractSuite } from "./critical-event-publisher.contract";

runCriticalEventPublisherContractSuite("LoggingCriticalEventPublisher", () => {
  const entries: string[] = [];

  return {
    publisher: new LoggingCriticalEventPublisher((entry) => {
      entries.push(entry);
    }),
    failingPublisher: new LoggingCriticalEventPublisher(() => {
      throw new Error("Fallo simulado en el logger");
    }),
    getRecordedEntries: () => Object.freeze([...entries]),
  };
});
