import crypto from 'crypto';
import { prisma, isDatabaseConfigured } from '../../config/prisma';
import { CryptoService } from '../../security/crypto.service';
import { formatColomboDateTime } from '../../security/time';
import { AuditService } from './audit.service';

export interface DecryptedRecordDTO {
  id: string;
  referenceCode: string;
  clientName: string;
  email: string;
  phone: string;
  passportOrId: string;
  itineraryNotes: string;
  destinationSummary: string;
  totalAmountUsd: number;
  advancePaidUsd: number;
  status: string;
  encryptionVersion: string;
  createdAtColombo: string;
  updatedAtColombo: string;
  // Raw MySQL ciphertext previews for the Encryption Verification View (no plaintext inside)
  rawCiphertext: {
    referenceCodeEnc: string;
    clientNameEnc: string;
    emailEnc: string;
    phoneEnc: string;
    passportOrIdEnc: string;
    itineraryNotesEnc: string;
    destinationSummaryEnc: string;
    totalAmountUsdEnc: string;
    advancePaidUsdEnc: string;
    statusEnc: string;
  };
}

export interface CreateEncryptedRecordInput {
  clientName: string;
  email: string;
  phone: string;
  passportOrId?: string;
  itineraryNotes?: string;
  destinationSummary: string;
  totalAmountUsd: number;
  advancePaidUsd: number;
  status?: string;
}

function safeDecrypt(envelope: string, fallback = ''): string {
  if (!envelope) return fallback;
  try {
    return CryptoService.decryptField(envelope);
  } catch {
    return '[Decryption Error — Check Key]';
  }
}

function safeDecryptInt(envelope: string, fallback: number): number {
  if (!envelope) return fallback;
  try {
    const parsed = Number(CryptoService.decryptField(envelope));
    return Number.isFinite(parsed) ? Math.round(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function toDecryptedDTO(row: {
  id: string;
  referenceCode: string;
  referenceCodeEnc: string;
  clientNameEnc: string;
  emailEnc: string;
  phoneEnc: string;
  passportOrIdEnc: string;
  itineraryNotesEnc: string;
  destinationSummaryEnc: string;
  totalAmountUsdEnc: string;
  advancePaidUsdEnc: string;
  statusEnc: string;
  destinationSummary: string;
  totalAmountUsd: number;
  advancePaidUsd: number;
  status: string;
  encryptionVersion: string;
  createdAt: Date;
  updatedAt: Date;
}): DecryptedRecordDTO {
  // Prefer AES-256-GCM encrypted columns; fall back to legacy columns only if backfill hasn't run yet.
  const referenceCode = row.referenceCodeEnc
    ? safeDecrypt(row.referenceCodeEnc, row.referenceCode)
    : row.referenceCode;
  const destinationSummary = row.destinationSummaryEnc
    ? safeDecrypt(row.destinationSummaryEnc, row.destinationSummary)
    : row.destinationSummary;
  const totalAmountUsd = row.totalAmountUsdEnc
    ? safeDecryptInt(row.totalAmountUsdEnc, row.totalAmountUsd)
    : row.totalAmountUsd;
  const advancePaidUsd = row.advancePaidUsdEnc
    ? safeDecryptInt(row.advancePaidUsdEnc, row.advancePaidUsd)
    : row.advancePaidUsd;
  const status = row.statusEnc
    ? safeDecrypt(row.statusEnc, row.status)
    : row.status;

  return {
    id: row.id,
    referenceCode,
    clientName: safeDecrypt(row.clientNameEnc),
    email: safeDecrypt(row.emailEnc),
    phone: safeDecrypt(row.phoneEnc),
    passportOrId: safeDecrypt(row.passportOrIdEnc),
    itineraryNotes: safeDecrypt(row.itineraryNotesEnc),
    destinationSummary,
    totalAmountUsd,
    advancePaidUsd,
    status,
    encryptionVersion: row.encryptionVersion,
    createdAtColombo: formatColomboDateTime(row.createdAt),
    updatedAtColombo: formatColomboDateTime(row.updatedAt),
    rawCiphertext: {
      referenceCodeEnc: CryptoService.formatCiphertextPreview(row.referenceCodeEnc || row.referenceCode, 64),
      clientNameEnc: CryptoService.formatCiphertextPreview(row.clientNameEnc, 64),
      emailEnc: CryptoService.formatCiphertextPreview(row.emailEnc, 64),
      phoneEnc: CryptoService.formatCiphertextPreview(row.phoneEnc, 64),
      passportOrIdEnc: CryptoService.formatCiphertextPreview(row.passportOrIdEnc, 64),
      itineraryNotesEnc: CryptoService.formatCiphertextPreview(row.itineraryNotesEnc, 72),
      destinationSummaryEnc: CryptoService.formatCiphertextPreview(row.destinationSummaryEnc, 64),
      totalAmountUsdEnc: CryptoService.formatCiphertextPreview(row.totalAmountUsdEnc, 64),
      advancePaidUsdEnc: CryptoService.formatCiphertextPreview(row.advancePaidUsdEnc, 64),
      statusEnc: CryptoService.formatCiphertextPreview(row.statusEnc, 64),
    },
  };
}

export class VaultService {
  /**
   * List encrypted records and decrypt them on-demand for authorized SSR views.
   * Uses HMAC-SHA256 blind indexes (emailHash, phoneHash, referenceCodeHash, statusHash)
   * so exact lookups and status filtering work without decrypting the entire table.
   */
  static async listRecords(searchQuery?: string, statusFilter?: string): Promise<DecryptedRecordDTO[]> {
    if (!isDatabaseConfigured()) return [];

    const q = (searchQuery || '').trim();
    const st = (statusFilter || '').trim().toUpperCase();
    const canBlindIndex = CryptoService.isConfigured();

    const andClauses: Record<string, unknown>[] = [];

    if (q) {
      const qHash = canBlindIndex ? CryptoService.computeBlindIndex(q) : '';
      andClauses.push({
        OR: [
          { referenceCode: { contains: q } },
          { destinationSummary: { contains: q } },
          ...(qHash
            ? [{ referenceCodeHash: qHash }, { emailHash: qHash }, { phoneHash: qHash }]
            : []),
        ],
      });
    }

    if (st && st !== 'ALL') {
      const stHash = canBlindIndex ? CryptoService.computeBlindIndex(st) : '';
      andClauses.push({
        OR: [{ status: st }, ...(stHash ? [{ statusHash: stHash }] : [])],
      });
    }

    const rows = await prisma.encryptedClientRecord.findMany({
      where: andClauses.length > 0 ? { AND: andClauses } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return rows.map(toDecryptedDTO);
  }

  static async createRecord(
    input: CreateEncryptedRecordInput,
    actorUserId: string,
    deviceId: string,
    ip: string
  ): Promise<DecryptedRecordDTO> {
    CryptoService.assertConfigured();

    const suffix = Math.floor(100 + Math.random() * 900);
    const humanReferenceCode = `SRJ-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}${suffix}`;
    const opaqueId = `opaque:${crypto.randomUUID().slice(0, 16)}`;
    const totalUsd = Math.max(0, Math.round(input.totalAmountUsd));
    const advanceUsd = Math.max(0, Math.round(input.advancePaidUsd));
    const normalizedStatus = (input.status || 'CONFIRMED').toUpperCase();

    const created = await prisma.encryptedClientRecord.create({
      data: {
        // Keep unique constraint satisfied via opaque token; human code lives in referenceCodeEnc.
        referenceCode: opaqueId,
        referenceCodeEnc: CryptoService.encryptField(humanReferenceCode),
        referenceCodeHash: CryptoService.computeBlindIndex(humanReferenceCode),
        clientNameEnc: CryptoService.encryptField(input.clientName.trim()),
        emailEnc: CryptoService.encryptField(input.email.trim()),
        emailHash: CryptoService.computeBlindIndex(input.email),
        phoneEnc: CryptoService.encryptField(input.phone.trim()),
        phoneHash: CryptoService.computeBlindIndex(input.phone),
        passportOrIdEnc: CryptoService.encryptField((input.passportOrId || '').trim()),
        itineraryNotesEnc: CryptoService.encryptField((input.itineraryNotes || '').trim()),
        destinationSummaryEnc: CryptoService.encryptField(input.destinationSummary.trim()),
        totalAmountUsdEnc: CryptoService.encryptField(String(totalUsd)),
        advancePaidUsdEnc: CryptoService.encryptField(String(advanceUsd)),
        statusEnc: CryptoService.encryptField(normalizedStatus),
        statusHash: CryptoService.computeBlindIndex(normalizedStatus),
        // Neutral redacted placeholders in legacy columns ensure zero plaintext in MySQL.
        destinationSummary: '[ENCRYPTED]',
        totalAmountUsd: 0,
        advancePaidUsd: 0,
        status: 'ENCRYPTED',
        encryptionVersion: 'v1',
        createdByUserId: actorUserId,
      },
    });

    await AuditService.record({
      actorUserId,
      deviceId,
      action: 'RECORD_ENCRYPTED_CREATE',
      resource: humanReferenceCode,
      status: 'SUCCESS',
      ipAddress: ip,
      metadata: { cipher: 'AES-256-GCM', version: 'v1', opaqueId },
    });

    return toDecryptedDTO(created);
  }

  /**
   * Compute dashboard KPI totals from decrypted DTOs on the server before SSR rendering,
   * because MySQL stores only 0 / [ENCRYPTED] placeholders in legacy numeric columns.
   */
  static async getDashboardSummary() {
    if (!isDatabaseConfigured()) {
      return {
        totalRecords: 0,
        totalValueUsd: 0,
        totalAdvanceUsd: 0,
        approvedDevices: 0,
        pendingDevices: 0,
        revokedDevices: 0,
      };
    }

    const [records, approvedDevices, pendingDevices, revokedDevices] = await Promise.all([
      this.listRecords(),
      prisma.authorizedDevice.count({ where: { status: 'APPROVED', revokedAt: null } }),
      prisma.authorizedDevice.count({ where: { status: 'PENDING' } }),
      prisma.authorizedDevice.count({ where: { status: { in: ['REVOKED', 'REJECTED'] } } }),
    ]);

    const totalValueUsd = records.reduce((sum, r) => sum + r.totalAmountUsd, 0);
    const totalAdvanceUsd = records.reduce((sum, r) => sum + r.advancePaidUsd, 0);

    return {
      totalRecords: records.length,
      totalValueUsd,
      totalAdvanceUsd,
      approvedDevices,
      pendingDevices,
      revokedDevices,
    };
  }
}
