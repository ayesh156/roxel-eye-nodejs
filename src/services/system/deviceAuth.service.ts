import { config } from '../../config/env';
import { prisma, isDatabaseConfigured } from '../../config/prisma';
import { CryptoService } from '../../security/crypto.service';
import { formatColomboDateTime } from '../../security/time';
import { AuditService } from './audit.service';

export const DEVICE_COOKIE_NAME = 'serendia_device_id';
export const DEVICE_COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365; // 1 year

export type DeviceStatus = 'APPROVED' | 'PENDING' | 'REVOKED' | 'REJECTED';

const SEED_WORKSTATION_TOKEN_HASH = CryptoService.hashDeviceToken(
  'seed-demo-approved-workstation-token'
);

// Explicit transition matrix: prevents invalid jumps (e.g. APPROVED -> REJECTED directly).
const ALLOWED_TRANSITIONS: Record<DeviceStatus, ReadonlySet<DeviceStatus>> = {
  PENDING: new Set<DeviceStatus>(['APPROVED', 'REJECTED', 'REVOKED', 'PENDING']),
  APPROVED: new Set<DeviceStatus>(['PENDING', 'REVOKED', 'APPROVED']),
  REVOKED: new Set<DeviceStatus>(['APPROVED', 'PENDING', 'REVOKED']),
  REJECTED: new Set<DeviceStatus>(['APPROVED', 'PENDING', 'REJECTED']),
};

export class DeviceTransitionError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'DeviceTransitionError';
    this.statusCode = statusCode;
  }
}

export interface DeviceMetadata {
  browser: string;
  os: string;
  deviceType: string;
  userAgentHash: string;
  fingerprintSummary: string;
}

export interface DeviceDTO {
  id: string;
  deviceName: string;
  approvalCode: string;
  status: string;
  browser: string;
  os: string;
  deviceType: string;
  lastIp: string;
  userEmail: string;
  userRole: string;
  approvedAtColombo: string;
  revokedAtColombo: string;
  lastSeenAtColombo: string;
  createdAtColombo: string;
}

export interface ResolvedDeviceSession {
  device: {
    id: string;
    deviceName: string;
    approvalCode: string;
    status: string;
    browser: string;
    os: string;
    deviceType: string;
    revokedAt: Date | null;
    lastSeenAtColombo: string;
  };
  user: {
    id: string;
    email: string;
    role: string;
    fullName: string;
    isActive: boolean;
  };
}

function safeDecryptIp(ipEnc: string | null | undefined, legacyIp: string): string {
  if (ipEnc && CryptoService.isEncryptedEnvelope(ipEnc)) {
    try {
      return CryptoService.decryptField(ipEnc);
    } catch {
      return '[Decryption Error]';
    }
  }
  return legacyIp === '[ENCRYPTED]' ? '—' : legacyIp || '—';
}

export function parseDeviceMetadata(userAgent: string): DeviceMetadata {
  const ua = userAgent || 'Unknown';
  let browser = 'Unknown Browser';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/') && !ua.includes('Edg/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Apple Safari';
  else if (ua.includes('curl/')) browser = 'cURL Client';

  let os = 'Unknown OS';
  if (ua.includes('Windows NT 10.0')) os = 'Windows 10/11';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS / iPadOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('Linux')) os = 'Linux';

  const deviceType =
    ua.includes('Mobile') || ua.includes('iPhone') || ua.includes('Android')
      ? 'mobile'
      : ua.includes('iPad') || ua.includes('Tablet')
        ? 'tablet'
        : 'desktop';

  return {
    browser,
    os,
    deviceType,
    userAgentHash: CryptoService.hashDeviceToken(ua),
    fingerprintSummary: `${os} · ${browser} (${deviceType})`,
  };
}

export class DeviceAuthService {
  /**
   * Resolve a device and its owning user from the raw HttpOnly device cookie.
   * Only the SHA-256 hash is ever queried against MySQL.
   */
  static async resolveByRawToken(rawToken: string | undefined): Promise<ResolvedDeviceSession | null> {
    if (!rawToken || !isDatabaseConfigured()) return null;

    const tokenHash = CryptoService.hashDeviceToken(rawToken);
    const device = await prisma.authorizedDevice.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!device || !device.user) return null;

    let fullName = device.user.email;
    if (device.user.fullNameEnc && CryptoService.isEncryptedEnvelope(device.user.fullNameEnc)) {
      try {
        fullName = CryptoService.decryptField(device.user.fullNameEnc);
      } catch {
        fullName = device.user.email;
      }
    }

    return {
      device: {
        id: device.id,
        deviceName: device.deviceName,
        approvalCode: device.approvalCode,
        status: device.status,
        browser: device.browser,
        os: device.os,
        deviceType: device.deviceType,
        revokedAt: device.revokedAt,
        lastSeenAtColombo: formatColomboDateTime(device.lastSeenAt),
      },
      user: {
        id: device.user.id,
        email: device.user.email,
        role: device.user.role,
        fullName,
        isActive: device.user.isActive,
      },
    };
  }

  /**
   * Update lastSeenAt and encrypted IP when an approved device auto-logs into /system.
   */
  static async touchLastSeen(deviceId: string, ip: string): Promise<void> {
    if (!isDatabaseConfigured()) return;
    const canEncrypt = CryptoService.isConfigured();
    await prisma.authorizedDevice.update({
      where: { id: deviceId },
      data: {
        lastSeenAt: new Date(),
        lastIp: canEncrypt ? '[ENCRYPTED]' : ip,
        ...(canEncrypt && ip ? { lastIpEnc: CryptoService.encryptField(ip) } : {}),
      },
    });
  }

  /**
   * Check whether a real (non-seed) approved admin device already exists.
   */
  static async canBootstrapAdminDevice(): Promise<boolean> {
    if (!isDatabaseConfigured() || !config.system.bootstrapKey) return false;
    const realApprovedAdminCount = await prisma.authorizedDevice.count({
      where: {
        status: 'APPROVED',
        revokedAt: null,
        tokenHash: { not: SEED_WORKSTATION_TOKEN_HASH },
        user: { role: 'SUPER_ADMIN', isActive: true },
      },
    });
    return realApprovedAdminCount === 0;
  }

  /**
   * Register an unrecognized device as PENDING, or immediately APPROVE it if a valid
   * one-time SYSTEM_BOOTSTRAP_KEY is provided when no real admin device is bound yet.
   */
  static async requestAccess(params: {
    rawToken: string;
    deviceName: string;
    email: string;
    fullName?: string;
    userAgent: string;
    ip: string;
    bootstrapKey?: string;
  }): Promise<{ status: 'APPROVED' | 'PENDING'; approvalCode: string; deviceId: string }> {
    const emailNormalized = params.email.trim().toLowerCase();
    const emailHash = CryptoService.computeBlindIndex(emailNormalized);
    const tokenHash = CryptoService.hashDeviceToken(params.rawToken);
    const meta = parseDeviceMetadata(params.userAgent);
    const canEncrypt = CryptoService.isConfigured();

    const isBootstrapAttempt =
      Boolean(params.bootstrapKey) &&
      Boolean(config.system.bootstrapKey) &&
      params.bootstrapKey === config.system.bootstrapKey &&
      (await this.canBootstrapAdminDevice());

    let user = await prisma.systemUser.findUnique({ where: { emailHash } });
    if (!user) {
      const displayName = (params.fullName || emailNormalized.split('@')[0] || 'Operator').trim();
      user = await prisma.systemUser.create({
        data: {
          email: emailNormalized,
          emailHash,
          fullNameEnc: canEncrypt ? CryptoService.encryptField(displayName) : '',
          role: isBootstrapAttempt ? 'SUPER_ADMIN' : 'OPERATOR',
          isActive: true,
        },
      });
    } else if (isBootstrapAttempt && user.role !== 'SUPER_ADMIN') {
      user = await prisma.systemUser.update({
        where: { id: user.id },
        data: { role: 'SUPER_ADMIN', isActive: true },
      });
    }

    const approvalCode = CryptoService.generateApprovalCode();
    const initialStatus = isBootstrapAttempt ? 'APPROVED' : 'PENDING';
    const ipEnc = canEncrypt && params.ip ? CryptoService.encryptField(params.ip) : '';
    const ipStored = canEncrypt ? '[ENCRYPTED]' : params.ip;

    const device = await prisma.authorizedDevice.upsert({
      where: { tokenHash },
      update: {
        userId: user.id,
        deviceName: params.deviceName.trim() || 'Unnamed Device',
        browser: meta.browser,
        os: meta.os,
        deviceType: meta.deviceType,
        lastIp: ipStored,
        lastIpEnc: ipEnc,
        userAgentHash: meta.userAgentHash,
        fingerprintSummary: meta.fingerprintSummary,
        status: initialStatus,
        ...(isBootstrapAttempt ? { approvedAt: new Date(), approvedById: user.id, revokedAt: null } : {}),
      },
      create: {
        userId: user.id,
        deviceName: params.deviceName.trim() || 'Unnamed Device',
        tokenHash,
        approvalCode,
        status: initialStatus,
        browser: meta.browser,
        os: meta.os,
        deviceType: meta.deviceType,
        lastIp: ipStored,
        lastIpEnc: ipEnc,
        userAgentHash: meta.userAgentHash,
        fingerprintSummary: meta.fingerprintSummary,
        approvedById: isBootstrapAttempt ? user.id : null,
        approvedAt: isBootstrapAttempt ? new Date() : null,
        lastSeenAt: new Date(),
      },
    });

    await AuditService.record({
      actorUserId: user.id,
      deviceId: device.id,
      action: isBootstrapAttempt ? 'BOOTSTRAP_DEVICE_APPROVED' : 'DEVICE_ACCESS_REQUESTED',
      resource: `device:${device.approvalCode}`,
      status: isBootstrapAttempt ? 'SUCCESS' : 'PENDING',
      ipAddress: params.ip,
      metadata: { deviceName: device.deviceName, os: meta.os, browser: meta.browser },
    });

    return {
      status: initialStatus,
      approvalCode: device.approvalCode,
      deviceId: device.id,
    };
  }

  static async listAll(): Promise<DeviceDTO[]> {
    if (!isDatabaseConfigured()) return [];
    const devices = await prisma.authorizedDevice.findMany({
      orderBy: [{ status: 'asc' }, { lastSeenAt: 'desc' }],
      include: { user: { select: { email: true, role: true } } },
    });

    return devices.map((d) => {
      // Fallback to updatedAt only for legacy APPROVED rows created before approvedAt was consistently populated.
      const effectiveApprovedAt = d.approvedAt || (d.status === 'APPROVED' ? d.updatedAt : null);
      return {
        id: d.id,
        deviceName: d.deviceName,
        approvalCode: d.approvalCode,
        status: d.status,
        browser: d.browser,
        os: d.os,
        deviceType: d.deviceType,
        lastIp: safeDecryptIp(d.lastIpEnc, d.lastIp),
        userEmail: d.user?.email || '—',
        userRole: d.user?.role || 'OPERATOR',
        approvedAtColombo: formatColomboDateTime(effectiveApprovedAt),
        revokedAtColombo: formatColomboDateTime(d.revokedAt),
        lastSeenAtColombo: formatColomboDateTime(d.lastSeenAt),
        createdAtColombo: formatColomboDateTime(d.createdAt),
      };
    });
  }

  /**
   * Bidirectional device lifecycle transition with self-lockout protection and Asia/Colombo audit logging.
   */
  static async updateDeviceStatus(
    deviceId: string,
    targetStatus: DeviceStatus,
    actorUserId: string,
    actorDeviceId: string,
    ip: string
  ): Promise<DeviceDTO> {
    const existing = await prisma.authorizedDevice.findUnique({
      where: { id: deviceId },
      include: { user: { select: { email: true, role: true, isActive: true } } },
    });

    if (!existing) {
      throw new DeviceTransitionError('Device record not found', 404);
    }

    const currentStatus = existing.status as DeviceStatus;
    const allowed = ALLOWED_TRANSITIONS[currentStatus];
    if (!allowed || !allowed.has(targetStatus)) {
      throw new DeviceTransitionError(
        `Transition from ${currentStatus} to ${targetStatus} is not permitted.`,
        400
      );
    }

    // Prevent the currently logged-in admin from locking out the entire /system portal.
    if (deviceId === actorDeviceId && targetStatus !== 'APPROVED') {
      const otherApprovedSuperAdmins = await prisma.authorizedDevice.count({
        where: {
          id: { not: deviceId },
          status: 'APPROVED',
          revokedAt: null,
          user: { role: 'SUPER_ADMIN', isActive: true },
        },
      });
      if (otherApprovedSuperAdmins === 0) {
        throw new DeviceTransitionError(
          'Self-lockout prevented: you cannot revoke or pause the only remaining approved SUPER_ADMIN device.',
          409
        );
      }
    }

    const now = new Date();
    const updateData =
      targetStatus === 'APPROVED'
        ? { status: 'APPROVED', approvedById: actorUserId, approvedAt: now, revokedAt: null }
        : targetStatus === 'PENDING'
          ? { status: 'PENDING', approvedAt: null, revokedAt: null }
          : { status: targetStatus, revokedAt: now };

    const updated = await prisma.authorizedDevice.update({
      where: { id: deviceId },
      data: updateData,
      include: { user: { select: { email: true, role: true } } },
    });

    const auditAction =
      targetStatus === 'APPROVED'
        ? currentStatus === 'REVOKED' || currentStatus === 'REJECTED'
          ? 'DEVICE_REAPPROVED'
          : 'DEVICE_APPROVED'
        : targetStatus === 'PENDING'
          ? 'DEVICE_SET_PENDING'
          : targetStatus === 'REVOKED'
            ? 'DEVICE_REVOKED'
            : 'DEVICE_REJECTED';

    await AuditService.record({
      actorUserId,
      deviceId: updated.id,
      action: auditAction,
      resource: `device:${updated.approvalCode}`,
      status: targetStatus === 'REJECTED' ? 'DENIED' : targetStatus === 'PENDING' ? 'PENDING' : 'SUCCESS',
      ipAddress: ip,
      metadata: {
        deviceName: updated.deviceName,
        previousStatus: currentStatus,
        newStatus: targetStatus,
      },
    });

    return {
      id: updated.id,
      deviceName: updated.deviceName,
      approvalCode: updated.approvalCode,
      status: updated.status,
      browser: updated.browser,
      os: updated.os,
      deviceType: updated.deviceType,
      lastIp: safeDecryptIp(updated.lastIpEnc, updated.lastIp),
      userEmail: updated.user.email,
      userRole: updated.user.role,
      approvedAtColombo: formatColomboDateTime(updated.approvedAt),
      revokedAtColombo: formatColomboDateTime(updated.revokedAt),
      lastSeenAtColombo: formatColomboDateTime(updated.lastSeenAt),
      createdAtColombo: formatColomboDateTime(updated.createdAt),
    };
  }

  static async approveDevice(deviceId: string, approverUserId: string, actorDeviceId: string, ip: string): Promise<DeviceDTO> {
    return this.updateDeviceStatus(deviceId, 'APPROVED', approverUserId, actorDeviceId, ip);
  }

  static async setPendingDevice(deviceId: string, actorUserId: string, actorDeviceId: string, ip: string): Promise<DeviceDTO> {
    return this.updateDeviceStatus(deviceId, 'PENDING', actorUserId, actorDeviceId, ip);
  }

  static async rejectDevice(deviceId: string, actorUserId: string, actorDeviceId: string, ip: string): Promise<DeviceDTO> {
    return this.updateDeviceStatus(deviceId, 'REJECTED', actorUserId, actorDeviceId, ip);
  }

  static async revokeDevice(deviceId: string, actorUserId: string, actorDeviceId: string, ip: string): Promise<DeviceDTO> {
    return this.updateDeviceStatus(deviceId, 'REVOKED', actorUserId, actorDeviceId, ip);
  }
}
