"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VaultService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = require("../../config/prisma");
const crypto_service_1 = require("../../security/crypto.service");
const time_1 = require("../../security/time");
const audit_service_1 = require("./audit.service");
function safeDecrypt(envelope, fallback = '') {
    if (!envelope)
        return fallback;
    try {
        return crypto_service_1.CryptoService.decryptField(envelope);
    }
    catch {
        return '[Decryption Error — Check Key]';
    }
}
function safeDecryptInt(envelope, fallback) {
    if (!envelope)
        return fallback;
    try {
        const parsed = Number(crypto_service_1.CryptoService.decryptField(envelope));
        return Number.isFinite(parsed) ? Math.round(parsed) : fallback;
    }
    catch {
        return fallback;
    }
}
function toDecryptedDTO(row) {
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
        createdAtColombo: (0, time_1.formatColomboDateTime)(row.createdAt),
        updatedAtColombo: (0, time_1.formatColomboDateTime)(row.updatedAt),
        rawCiphertext: {
            referenceCodeEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.referenceCodeEnc || row.referenceCode, 64),
            clientNameEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.clientNameEnc, 64),
            emailEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.emailEnc, 64),
            phoneEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.phoneEnc, 64),
            passportOrIdEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.passportOrIdEnc, 64),
            itineraryNotesEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.itineraryNotesEnc, 72),
            destinationSummaryEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.destinationSummaryEnc, 64),
            totalAmountUsdEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.totalAmountUsdEnc, 64),
            advancePaidUsdEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.advancePaidUsdEnc, 64),
            statusEnc: crypto_service_1.CryptoService.formatCiphertextPreview(row.statusEnc, 64),
        },
    };
}
class VaultService {
    /**
     * List encrypted records and decrypt them on-demand for authorized SSR views.
     * Uses HMAC-SHA256 blind indexes (emailHash, phoneHash, referenceCodeHash, statusHash)
     * so exact lookups and status filtering work without decrypting the entire table.
     */
    static async listRecords(searchQuery, statusFilter) {
        if (!(0, prisma_1.isDatabaseConfigured)())
            return [];
        const q = (searchQuery || '').trim();
        const st = (statusFilter || '').trim().toUpperCase();
        const canBlindIndex = crypto_service_1.CryptoService.isConfigured();
        const andClauses = [];
        if (q) {
            const qHash = canBlindIndex ? crypto_service_1.CryptoService.computeBlindIndex(q) : '';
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
            const stHash = canBlindIndex ? crypto_service_1.CryptoService.computeBlindIndex(st) : '';
            andClauses.push({
                OR: [{ status: st }, ...(stHash ? [{ statusHash: stHash }] : [])],
            });
        }
        const rows = await prisma_1.prisma.encryptedClientRecord.findMany({
            where: andClauses.length > 0 ? { AND: andClauses } : undefined,
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
        return rows.map(toDecryptedDTO);
    }
    static async createRecord(input, actorUserId, deviceId, ip) {
        crypto_service_1.CryptoService.assertConfigured();
        const suffix = Math.floor(100 + Math.random() * 900);
        const humanReferenceCode = `SRJ-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}${suffix}`;
        const opaqueId = `opaque:${crypto_1.default.randomUUID().slice(0, 16)}`;
        const totalUsd = Math.max(0, Math.round(input.totalAmountUsd));
        const advanceUsd = Math.max(0, Math.round(input.advancePaidUsd));
        const normalizedStatus = (input.status || 'CONFIRMED').toUpperCase();
        const created = await prisma_1.prisma.encryptedClientRecord.create({
            data: {
                // Keep unique constraint satisfied via opaque token; human code lives in referenceCodeEnc.
                referenceCode: opaqueId,
                referenceCodeEnc: crypto_service_1.CryptoService.encryptField(humanReferenceCode),
                referenceCodeHash: crypto_service_1.CryptoService.computeBlindIndex(humanReferenceCode),
                clientNameEnc: crypto_service_1.CryptoService.encryptField(input.clientName.trim()),
                emailEnc: crypto_service_1.CryptoService.encryptField(input.email.trim()),
                emailHash: crypto_service_1.CryptoService.computeBlindIndex(input.email),
                phoneEnc: crypto_service_1.CryptoService.encryptField(input.phone.trim()),
                phoneHash: crypto_service_1.CryptoService.computeBlindIndex(input.phone),
                passportOrIdEnc: crypto_service_1.CryptoService.encryptField((input.passportOrId || '').trim()),
                itineraryNotesEnc: crypto_service_1.CryptoService.encryptField((input.itineraryNotes || '').trim()),
                destinationSummaryEnc: crypto_service_1.CryptoService.encryptField(input.destinationSummary.trim()),
                totalAmountUsdEnc: crypto_service_1.CryptoService.encryptField(String(totalUsd)),
                advancePaidUsdEnc: crypto_service_1.CryptoService.encryptField(String(advanceUsd)),
                statusEnc: crypto_service_1.CryptoService.encryptField(normalizedStatus),
                statusHash: crypto_service_1.CryptoService.computeBlindIndex(normalizedStatus),
                // Neutral redacted placeholders in legacy columns ensure zero plaintext in MySQL.
                destinationSummary: '[ENCRYPTED]',
                totalAmountUsd: 0,
                advancePaidUsd: 0,
                status: 'ENCRYPTED',
                encryptionVersion: 'v1',
                createdByUserId: actorUserId,
            },
        });
        await audit_service_1.AuditService.record({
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
        if (!(0, prisma_1.isDatabaseConfigured)()) {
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
            prisma_1.prisma.authorizedDevice.count({ where: { status: 'APPROVED', revokedAt: null } }),
            prisma_1.prisma.authorizedDevice.count({ where: { status: 'PENDING' } }),
            prisma_1.prisma.authorizedDevice.count({ where: { status: { in: ['REVOKED', 'REJECTED'] } } }),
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
exports.VaultService = VaultService;
