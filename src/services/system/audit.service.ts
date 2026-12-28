import { prisma, isDatabaseConfigured } from '../../config/prisma';
import { CryptoService } from '../../security/crypto.service';
import { formatColomboDateTime } from '../../security/time';

export interface AuditEventInput {
  actorUserId?: string | null;
  deviceId?: string | null;
  action: string;
  resource?: string;
  status?: 'SUCCESS' | 'PENDING' | 'DENIED' | 'ERROR';
  ipAddress?: string;
  metadata?: Record<string, unknown>;
}

export interface AuditLogDTO {
  id: string;
  action: string;
  resource: string;
  status: string;
  ipAddress: string;
  metadata: Record<string, unknown>;
  actorEmail: string;
  deviceName: string;
  approvalCode: string;
  createdAtColombo: string;
}

function safeDecryptText(enc: string | null | undefined, fallback: string): string {
  if (enc && CryptoService.isEncryptedEnvelope(enc)) {
    try {
      return CryptoService.decryptField(enc);
    } catch {
      return '[Decryption Error]';
    }
  }
  return fallback === '[ENCRYPTED]' ? '—' : fallback || '—';
}

export class AuditService {
  /**
   * Persist an immutable security/operations audit event.
   * IP addresses and metadata are AES-256-GCM encrypted before MySQL persistence,
   * while legacy plaintext columns store redacted placeholders.
   */
  static async record(input: AuditEventInput): Promise<void> {
    if (!isDatabaseConfigured()) return;
    try {
      const rawIp = input.ipAddress ?? '';
      const rawMeta = JSON.stringify(input.metadata ?? {});
      const canEncrypt = CryptoService.isConfigured();

      await prisma.systemAuditLog.create({
        data: {
          actorUserId: input.actorUserId ?? null,
          deviceId: input.deviceId ?? null,
          action: input.action,
          resource: input.resource ?? '',
          status: input.status ?? 'SUCCESS',
          ipAddress: canEncrypt ? '[ENCRYPTED]' : rawIp,
          ipAddressEnc: canEncrypt && rawIp ? CryptoService.encryptField(rawIp) : '',
          metadataJson: canEncrypt ? '{}' : rawMeta,
          metadataJsonEnc: canEncrypt ? CryptoService.encryptField(rawMeta) : null,
        },
      });
    } catch (err) {
      console.error('[AuditService] Failed to write audit log:', err);
    }
  }

  static async listRecent(limit = 50): Promise<AuditLogDTO[]> {
    if (!isDatabaseConfigured()) return [];
    const rows = await prisma.systemAuditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        actorUser: { select: { email: true } },
        device: { select: { deviceName: true, approvalCode: true } },
      },
    });

    return rows.map((row) => {
      let metadata: Record<string, unknown> = {};
      try {
        const decryptedMeta =
          row.metadataJsonEnc && CryptoService.isEncryptedEnvelope(row.metadataJsonEnc)
            ? CryptoService.decryptField(row.metadataJsonEnc)
            : row.metadataJson || '{}';
        metadata = JSON.parse(decryptedMeta) as Record<string, unknown>;
      } catch {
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
        createdAtColombo: formatColomboDateTime(row.createdAt),
      };
    });
  }
}
