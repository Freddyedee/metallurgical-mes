/**
 * Composición de la cubicación (RF-025). Separada de `balance.ts`, que debe seguir siendo
 * una composición hoja para `commercial` (P4).
 */
import { getAuditWriter } from "@/infrastructure/composition/audit";
import { getBalanceStatusQueryService } from "@/infrastructure/composition/balance";
import { getOperationalConfigReader } from "@/infrastructure/composition/configuration";
import { getAuthorizationService } from "@/infrastructure/composition/identity";
import { getMasterDataQueryService } from "@/infrastructure/composition/master-data";
import { getOperationsQueryService } from "@/infrastructure/composition/operations";
import {
  translateBalanceStatusCircuitIds,
  translateOperationsCircuitIds,
} from "@/infrastructure/composition/simulated-circuit-ids";
import { getSharedPrismaClient } from "@/infrastructure/database/prisma-client";
import { PrismaTransactionRunner } from "@/infrastructure/database/prisma-transaction-runner";
import { PrismaHoldupCertificateRepository } from "@/modules/balance/adapters/outbound/holdup/prisma-holdup-certificate-repository";
import { CertifyHoldup } from "@/modules/balance/application/use-cases/holdup/certify-holdup";
import { GetHoldupFormOptions } from "@/modules/balance/application/use-cases/holdup/get-holdup-form-options";
import { PreviewCorrection } from "@/modules/balance/application/use-cases/holdup/preview-correction";
import { PreviewHoldup } from "@/modules/balance/application/use-cases/holdup/preview-holdup";
import { GetHoldup } from "@/modules/balance/application/use-cases/holdup/get-holdup";
import { ListHoldups } from "@/modules/balance/application/use-cases/holdup/list-holdups";
import { PrepareHoldup } from "@/modules/balance/application/use-cases/holdup/prepare-holdup";
import { UpdateHoldup } from "@/modules/balance/application/use-cases/holdup/update-holdup";

export function getHoldupComposition() {
  const prisma = getSharedPrismaClient();
  const masterData = getMasterDataQueryService();
  // Operaciones y estado del balance son simulados (D-07): ver `simulated-circuit-ids.ts`.
  const deps = {
    authorizationService: getAuthorizationService(),
    masterData,
    operationalConfig: getOperationalConfigReader(),
    operations: translateOperationsCircuitIds(getOperationsQueryService(), masterData),
    balanceStatus: translateBalanceStatusCircuitIds(getBalanceStatusQueryService(), masterData),
    repository: new PrismaHoldupCertificateRepository(prisma),
    auditWriter: getAuditWriter(),
    transactionRunner: new PrismaTransactionRunner(prisma),
    clock: { now: () => new Date() },
  };
  return Object.freeze({
    prepareHoldup: new PrepareHoldup(deps),
    certifyHoldup: new CertifyHoldup(deps),
    updateHoldup: new UpdateHoldup(deps),
    getHoldup: new GetHoldup(deps),
    listHoldups: new ListHoldups(deps),
    previewHoldup: new PreviewHoldup(deps),
    previewCorrection: new PreviewCorrection(deps),
    getFormOptions: new GetHoldupFormOptions(deps),
  });
}
