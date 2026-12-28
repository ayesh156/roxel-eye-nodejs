"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = void 0;
const prisma_1 = require("../../config/prisma");
const crypto_service_1 = require("../../security/crypto.service");
const time_1 = require("../../security/time");
function safeDecryptText(enc, fallback) {
    if (enc && crypto_service_1.CryptoService.isEncryptedEnvelope(enc)) {
        try {
            return crypto_service_1.CryptoService.decryptField(enc);
        }
        catch {
            return '[Decryption Error]';
        }
    }
    return fallback === '[ENCRYPTED]' ? '—' : fallback || '—';
}
class AuditService {
    /**
     * Persist an immutable security/operations audit event.
     * IP addresses and metadata are AES-256-GCM encrypted before MySQL persistence,
     * while legacy plaintext columns store redacted placeholders.
     */
    static async record(input) {
        if (!(0, prisma_1.isDatabaseConfigured)())
            return;
        try {
            const rawIp = input.ipAddress ?? '';
            const rawMeta = JSON.stringify(input.metadata ?? {});
            const canEncrypt = crypto_service_1.CryptoService.isConfigured();
            await prisma_1.prisma.systemAuditLog.create({
                data: {
                    actorUserId: input.actorUserId ?? null,
                    deviceId: input.deviceId ?? null,
                    action: input.action,
                    resource: input.resource ?? '',
                    status: input.status ?? 'SUCCESS',
                    ipAddress: canEncrypt ? '[ENCRYPTED]' : rawIp,
                    ipAddressEnc: canEncrypt && rawIp ? crypto_service_1.CryptoService.encryptField(rawIp) : '',
                    metadataJson: canEncrypt ? '{}' : rawMeta,
                    metadataJsonEnc: canEncrypt ? crypto_service_1.CryptoService.encryptField(rawMeta) : null,
                },
            });
        }
        catch (err) {
            console.error('[AuditService] Failed to write audit log:', err);
        }
    }
    static async listRecent(limit = 50) {
        if (!(0, prisma_1.isDatabaseConfigured)())
            return [];
        const rows = await prisma_1.prisma.systemAuditLog.findMany({
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                actorUser: { select: { email: true } },
                device: { select: { deviceName: true, approvalCode: true } },
            },
        });
        return rows.map((row) => {
            let metadata = {};
            try {
                const decryptedMeta = row.metadataJsonEnc && crypto_service_1.CryptoService.isEncryptedEnvelope(row.metadataJsonEnc)
                    ? crypto_service_1.CryptoService.decryptField(row.metadataJsonEnc)
                    : row.metadataJson || '{}';
                metadata = JSON.parse(decryptedMeta);
            }
            catch {
                metadata = {};
            }
            return {
                id: row.id,
                action: row.action,
                resource: row.resource,
                status: row.status,
                ipAddress: safeDecryptText(row.ipAddressEnc, row.ipAddress),
                metadata,
                actorEmail: row.actorUser?.email || 'System',
                deviceName: row.device?.deviceName || '—',
                approvalCode: row.device?.approvalCode || '—',
                createdAtColombo: (0, time_1.formatColomboDateTime)(row.createdAt),
            };
        });
    }
}
exports.AuditService = AuditService;
