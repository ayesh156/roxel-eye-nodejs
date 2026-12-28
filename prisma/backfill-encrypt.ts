import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { CryptoService } from '../src/security/crypto.service';

const prisma = new PrismaClient();

/**
 * Idempotent migration helper for existing MySQL rows.
 * Only encrypts rows whose `*Enc` column is empty, so running it repeatedly
 * never double-encrypts data. Legacy plaintext columns are redacted to neutral placeholders.
 */
async function main() {
  CryptoService.assertConfigured();

  let recordsUpdated = 0;
  let devicesUpdated = 0;
  let logsUpdated = 0;

  // 1. Backfill EncryptedClientRecord
  const records = await prisma.encryptedClientRecord.findMany();
  for (const row of records) {
    const needsRefEnc = !row.referenceCodeEnc;
    const needsDestEnc = !row.destinationSummaryEnc;
    const needsTotalEnc = !row.totalAmountUsdEnc;
    const needsAdvEnc = !row.advancePaidUsdEnc;
    const needsStatusEnc = !row.statusEnc;

    if (!needsRefEnc && !needsDestEnc && !needsTotalEnc && !needsAdvEnc && !needsStatusEnc) {
      continue;
    }

    const realRef = row.referenceCode.startsWith('opaque:') ? row.id : row.referenceCode;
    const realStatus = row.status === 'ENCRYPTED' ? 'CONFIRMED' : row.status;
    const realDest = row.destinationSummary === '[ENCRYPTED]' ? '' : row.destinationSummary;

    await prisma.encryptedClientRecord.update({
      where: { id: row.id },
      data: {
        ...(needsRefEnc
          ? {
              referenceCode: `opaque:${row.id}`,
              referenceCodeEnc: CryptoService.encryptField(realRef),
              referenceCodeHash: CryptoService.computeBlindIndex(realRef),
            }
          : {}),
        ...(needsDestEnc
          ? {
              destinationSummaryEnc: CryptoService.encryptField(realDest),
              destinationSummary: '[ENCRYPTED]',
            }
          : {}),
        ...(needsTotalEnc
          ? {
              totalAmountUsdEnc: CryptoService.encryptField(String(row.totalAmountUsd)),
              totalAmountUsd: 0,
            }
          : {}),
        ...(needsAdvEnc
          ? {
              advancePaidUsdEnc: CryptoService.encryptField(String(row.advancePaidUsd)),
              advancePaidUsd: 0,
            }
          : {}),
        ...(needsStatusEnc
          ? {
              statusEnc: CryptoService.encryptField(realStatus),
              statusHash: CryptoService.computeBlindIndex(realStatus),
              status: 'ENCRYPTED',
            }
          : {}),
      },
    });
    recordsUpdated++;
  }

  // 2. Backfill AuthorizedDevice (lastIpEnc + missing approvedAt on APPROVED devices)
  const devices = await prisma.authorizedDevice.findMany();
  for (const dev of devices) {
    const needsIpEnc = !dev.lastIpEnc && dev.lastIp && dev.lastIp !== '[ENCRYPTED]';
    const needsApprovedAt = dev.status === 'APPROVED' && !dev.approvedAt;

    if (!needsIpEnc && !needsApprovedAt) continue;

    await prisma.authorizedDevice.update({
      where: { id: dev.id },
      data: {
        ...(needsIpEnc
          ? {
              lastIpEnc: CryptoService.encryptField(dev.lastIp),
              lastIp: '[ENCRYPTED]',
            }
          : {}),
        ...(needsApprovedAt ? { approvedAt: dev.updatedAt } : {}),
      },
    });
    devicesUpdated++;
  }

  // 3. Backfill SystemAuditLog (ipAddressEnc + metadataJsonEnc)
  const logs = await prisma.systemAuditLog.findMany();
  for (const log of logs) {
    const needsIpEnc = !log.ipAddressEnc && log.ipAddress && log.ipAddress !== '[ENCRYPTED]';
    const needsMetaEnc = !log.metadataJsonEnc;

    if (!needsIpEnc && !needsMetaEnc) continue;

    await prisma.systemAuditLog.update({
      where: { id: log.id },
      data: {
        ...(needsIpEnc
          ? {
              ipAddressEnc: CryptoService.encryptField(log.ipAddress),
              ipAddress: '[ENCRYPTED]',
            }
          : {}),
        ...(needsMetaEnc
          ? {
              metadataJsonEnc: CryptoService.encryptField(log.metadataJson || '{}'),
              metadataJson: '{}',
            }
          : {}),
      },
    });
    logsUpdated++;
  }

  console.log(
    `[Backfill] Completed idempotently. Updated -> records: ${recordsUpdated}, devices: ${devicesUpdated}, auditLogs: ${logsUpdated}`
  );
}

main()
  .catch((err) => {
    console.error('[Backfill Error]', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
