import { Request, Response } from 'express';
import { z } from 'zod';
import { config } from '../../config/env';
import { checkDatabaseHealth, isDatabaseConfigured } from '../../config/prisma';
import { CryptoService } from '../../security/crypto.service';
import { nowColomboIso } from '../../security/time';
import {
  extractDeviceToken,
  getClientIp,
  setDeviceCookie,
} from '../../middleware/deviceGuard';
import {
  DeviceAuthService,
  DeviceStatus,
  DeviceTransitionError,
  ResolvedDeviceSession,
} from '../../services/system/deviceAuth.service';
import { VaultService } from '../../services/system/vault.service';
import { AuditService } from '../../services/system/audit.service';
import { getGatewayRegistrySnapshot } from '../../gateway/registry';

const accessFormSchema = z.object({
  deviceName: z.string().trim().min(2, 'Please provide a recognizable device name').max(120),
  email: z.string().trim().email('Please enter a valid operator email'),
  fullName: z.string().trim().max(120).optional(),
  bootstrapKey: z.string().trim().max(256).optional(),
});

const recordFormSchema = z.object({
  clientName: z.string().trim().min(2, 'Client name is required').max(140),
  email: z.string().trim().email('Valid client email is required'),
  phone: z.string().trim().min(5, 'Phone number is required').max(60),
  passportOrId: z.string().trim().max(80).optional(),
  itineraryNotes: z.string().trim().max(1200).optional(),
  destinationSummary: z.string().trim().min(2, 'Destination summary is required').max(200),
  totalAmountUsd: z.coerce.number().min(0).max(1000000),
  advancePaidUsd: z.coerce.number().min(0).max(1000000),
  status: z.enum(['CONFIRMED', 'IN_PROGRESS', 'PAID_IN_FULL', 'PENDING']).optional(),
});

function systemLocals(activePath: string, title: string, description: string, res: Response) {
  return {
    title,
    description,
    activePath,
    enableGatewayLab: config.enableGatewayLab,
    systemSession: res.locals.systemSession as ResolvedDeviceSession | undefined,
    colomboNow: nowColomboIso(),
    cryptoConfigured: CryptoService.isConfigured(),
  };
}

async function transitionDeviceFromSSR(
  req: Request,
  res: Response,
  targetStatus: DeviceStatus,
  noticeLabel: string
): Promise<void> {
  const session = res.locals.systemSession as ResolvedDeviceSession;
  try {
    await DeviceAuthService.updateDeviceStatus(
      String(req.params.id || ''),
      targetStatus,
      session.user.id,
      session.device.id,
      getClientIp(req)
    );
    res.redirect(`/system/devices?notice=${encodeURIComponent(noticeLabel)}`);
  } catch (err) {
    if (err instanceof DeviceTransitionError) {
      res.redirect(`/system/devices?error=${encodeURIComponent(err.message)}`);
      return;
    }
    throw err;
  }
}

export const SystemPageController = {
  async dashboard(_req: Request, res: Response): Promise<void> {
    const [summary, recentLogs, dbHealth] = await Promise.all([
      VaultService.getDashboardSummary(),
      AuditService.listRecent(8),
      checkDatabaseHealth(),
    ]);

    const gatewaySystemRoutes = getGatewayRegistrySnapshot().filter((r) =>
      r.prefix.startsWith('/api/v1/system')
    );

    res.render('system/dashboard', {
      ...systemLocals(
        '/system',
        'Operations Console — Serendia System',
        'Encrypted internal operations dashboard protected by device authorization.',
        res
      ),
      summary,
      recentLogs,
      dbHealth,
      gatewaySystemRoutes,
    });
  },

  async records(req: Request, res: Response): Promise<void> {
    const search = typeof req.query.q === 'string' ? req.query.q : '';
    const statusFilter = typeof req.query.status === 'string' ? req.query.status.toUpperCase() : 'ALL';
    const created = req.query.created === '1';
    const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';

    const session = res.locals.systemSession as ResolvedDeviceSession;
    const records = await VaultService.listRecords(search, statusFilter);

    await AuditService.record({
      actorUserId: session.user.id,
      deviceId: session.device.id,
      action: 'VAULT_SSR_DECRYPT_VIEW',
      resource: '/system/records',
      status: 'SUCCESS',
      ipAddress: getClientIp(req),
      metadata: { recordCount: records.length, searched: Boolean(search), statusFilter },
    });

    res.render('system/records', {
      ...systemLocals(
        '/system/records',
        'Encrypted Client Vault — Serendia System',
        'AES-256-GCM encrypted MySQL records decrypted on-demand for SSR.',
        res
      ),
      records,
      search,
      statusFilter,
      created,
      errorMsg,
    });
  },

  async createRecord(req: Request, res: Response): Promise<void> {
    const session = res.locals.systemSession as ResolvedDeviceSession;
    const parsed = recordFormSchema.safeParse(req.body);

    if (!parsed.success) {
      const msg = encodeURIComponent(parsed.error.issues[0]?.message || 'Invalid record input');
      res.redirect(`/system/records?error=${msg}`);
      return;
    }

    await VaultService.createRecord(
      parsed.data,
      session.user.id,
      session.device.id,
      getClientIp(req)
    );
    res.redirect('/system/records?created=1');
  },

  async devices(req: Request, res: Response): Promise<void> {
    const allDevices = await DeviceAuthService.listAll();
    const filter = typeof req.query.filter === 'string' ? req.query.filter.toUpperCase() : 'ALL';
    const notice = typeof req.query.notice === 'string' ? req.query.notice : '';
    const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';

    const counts = {
      ALL: allDevices.length,
      APPROVED: allDevices.filter((d) => d.status === 'APPROVED').length,
      PENDING: allDevices.filter((d) => d.status === 'PENDING').length,
      REVOKED: allDevices.filter((d) => d.status === 'REVOKED' || d.status === 'REJECTED').length,
    };

    const devices =
      filter === 'APPROVED'
        ? allDevices.filter((d) => d.status === 'APPROVED')
        : filter === 'PENDING'
          ? allDevices.filter((d) => d.status === 'PENDING')
          : filter === 'REVOKED'
            ? allDevices.filter((d) => d.status === 'REVOKED' || d.status === 'REJECTED')
            : allDevices;

    res.render('system/devices', {
      ...systemLocals(
        '/system/devices',
        'Device Permission Center — Serendia System',
        'Approve, pause, reject, or revoke physical devices for /system auto-login.',
        res
      ),
      devices,
      counts,
      activeFilter: filter,
      notice,
      errorMsg,
    });
  },

  async approveDevice(req: Request, res: Response): Promise<void> {
    await transitionDeviceFromSSR(req, res, 'APPROVED', 'approved');
  },

  async setPendingDevice(req: Request, res: Response): Promise<void> {
    await transitionDeviceFromSSR(req, res, 'PENDING', 'moved to pending');
  },

  async rejectDevice(req: Request, res: Response): Promise<void> {
    await transitionDeviceFromSSR(req, res, 'REJECTED', 'rejected');
  },

  async revokeDevice(req: Request, res: Response): Promise<void> {
    await transitionDeviceFromSSR(req, res, 'REVOKED', 'revoked');
  },

  async audit(_req: Request, res: Response): Promise<void> {
    const logs = await AuditService.listRecent(75);
    res.render('system/audit', {
      ...systemLocals(
        '/system/audit',
        'Security Audit Trail — Serendia System',
        'Chronological Asia/Colombo security and decryption audit log.',
        res
      ),
      logs,
    });
  },

  async accessPage(req: Request, res: Response): Promise<void> {
    if (!isDatabaseConfigured()) {
      res.status(503).render('system/setup-required', {
        title: 'Database Setup Required — Serendia System',
        description: 'MySQL DATABASE_URL is not configured yet.',
        activePath: '/system',
        dbHealth: { configured: false, connected: false, error: 'DATABASE_URL is not configured in .env' },
      });
      return;
    }

    const rawToken = extractDeviceToken(req);
    const existing = await DeviceAuthService.resolveByRawToken(rawToken);
    if (existing?.device.status === 'APPROVED' && existing.device.revokedAt === null) {
      res.redirect('/system');
      return;
    }
    if (existing?.device.status === 'PENDING') {
      res.redirect('/system/pending');
      return;
    }

    const canBootstrap = await DeviceAuthService.canBootstrapAdminDevice();
    const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';

    res.render('system/access', {
      ...systemLocals(
        '/system/access',
        'Device Authorization — Serendia System',
        'Identify this device to request /system access.',
        res
      ),
      canBootstrap,
      errorMsg,
    });
  },

  async submitAccessRequest(req: Request, res: Response): Promise<void> {
    if (!isDatabaseConfigured()) {
      res.redirect('/system');
      return;
    }

    const parsed = accessFormSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = encodeURIComponent(parsed.error.issues[0]?.message || 'Invalid form input');
      res.redirect(`/system/access?error=${msg}`);
      return;
    }

    let rawToken = extractDeviceToken(req);
    if (!rawToken) {
      rawToken = CryptoService.generateDeviceToken();
      setDeviceCookie(res, rawToken);
    }

    const result = await DeviceAuthService.requestAccess({
      rawToken,
      deviceName: parsed.data.deviceName,
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      userAgent: req.headers['user-agent'] || 'Unknown',
      ip: getClientIp(req),
      bootstrapKey: parsed.data.bootstrapKey,
    });

    if (result.status === 'APPROVED') {
      res.redirect('/system');
      return;
    }
    res.redirect('/system/pending');
  },

  async pendingPage(req: Request, res: Response): Promise<void> {
    if (!isDatabaseConfigured()) {
      res.redirect('/system');
      return;
    }

    const rawToken = extractDeviceToken(req);
    const session = await DeviceAuthService.resolveByRawToken(rawToken);

    if (!session) {
      res.redirect('/system/access');
      return;
    }
    if (session.device.status === 'APPROVED' && session.device.revokedAt === null) {
      res.redirect('/system');
      return;
    }
    if (session.device.status === 'REVOKED' || session.device.status === 'REJECTED') {
      res.status(403).render('system/revoked', {
        title: 'Device Access Revoked — Serendia System',
        description: 'This device is not authorized to access /system.',
        activePath: '/system',
        device: session.device,
      });
      return;
    }

    res.render('system/pending', {
      ...systemLocals(
        '/system/pending',
        'Awaiting Device Approval — Serendia System',
        'Your device is pending administrator approval.',
        res
      ),
      device: session.device,
      operatorEmail: session.user.email,
    });
  },
};
