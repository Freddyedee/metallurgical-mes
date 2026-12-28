/** Caso de uso ListHoldups: certificados por circuito y rango de fechas. */
import type { HoldupSummary, ListHoldupsInput } from "@/modules/balance/application/dto/holdup/holdup-dto";
import type { HoldupCertificateRepository } from "@/modules/balance/ports/outbound/holdup/holdup-certificate-repository";
import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
import { sum, toDecimalString } from "@/shared/decimal/decimal";

import { requireProductionDate } from "./holdup-context";

export interface ListHoldupsDependencies {
  readonly authorizationService: AuthorizationService;
  readonly repository: HoldupCertificateRepository;
}

export class ListHoldups {
  constructor(private readonly deps: ListHoldupsDependencies) {}

  async execute(input: ListHoldupsInput): Promise<ReadonlyArray<HoldupSummary>> {
    await this.deps.authorizationService.authorize({
      sessionId: input.sessionId,
      permission: "balance.records.view",
    });
    requireProductionDate(input.fromDate, "fromDate");
    requireProductionDate(input.toDate, "toDate");
    const certificates = await this.deps.repository.list(input);
    return certificates.map((certificate) => ({
      id: certificate.id,
      code: certificate.code,
      productionDate: certificate.productionDate,
      circuitId: certificate.circuitId,
      circuitCode: certificate.circuitCode,
      totalDryMassTms: toDecimalString(sum(certificate.vessels.map((vessel) => vessel.dryMassTms)), 4),
      revision: certificate.revision,
    }));
  }
}
