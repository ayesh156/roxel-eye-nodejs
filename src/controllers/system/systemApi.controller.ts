import { Request, Response } from 'express';
import { z } from 'zod';
import { CryptoService } from '../../security/crypto.service';
import { isDatabaseConfigured } from '../../config/prisma';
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

const requestDeviceSchema = z.object({
  deviceName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(190),
  fullName: z.string().trim().max(120).optional(),
  bootstrapKey: z.string().trim().max(256).optional(),
});

const deviceStatusSchema = z.object({
  status: z.enum(['APPROVED', 'PENDING', 'REVOKED', 'REJECTED']),
});

const createRecordSchema = z.object({
  clientName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(190),
  phone: z.string().trim().min(5, 'Phone number is required').max(60),
  passportOrId: z.string().trim().max(80).optional(),
  itineraryNotes: z.string().trim().max(1200).optional(),
  destinationSummary: z.string().trim().min(2).max(200),
  totalAmountUsd: z.coerce.number().min(0).max(1000000),
  advancePaidUsd: z.coerce.number().min(0).max(1000000),
  status: z.enum(['CONFIRMED', 'IN_PROGRESS', 'PAID_IN_FULL', 'PENDING']).optional(),
});

async function handleTransition(
  req: Request,
  res: Response,
  targetStatus: DeviceStatus
): Promise<void> {
  const session = res.locals.systemSession as ResolvedDeviceSession;
  const deviceId = String(req.params.id || '');
  try {
    const updated = await DeviceAuthService.updateDeviceStatus(
      deviceId,
      targetStatus,
      session.user.id,
      session.device.id,
      getClientIp(req)
    );
    res.locals.sendGateway({ device: updated });
  } catch (err) {
    if (err instanceof DeviceTransitionError) {
      res.locals.sendGatewayError(err.message, err.statusCode);
      return;
    }
    throw err;
  }
}

export const SystemApiController = {
  /**
   * POST /api/v1/system/auth/request
   * Publicly reachable only to register an unrecognized device as PENDING (or bootstrap).
   */
  async requestDeviceAccess(req: Request, res: Response): Promise<void> {
    if (!isDatabaseConfigured()) {
      res.locals.sendGatewayError('Database is not configured yet.', 503);
      return;
    }

    const parsed = requestDeviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid device request payload', 422);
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

    res.locals.sendGateway(result, result.status === 'APPROVED' ? 200 : 202);
  },

  /**
   * GET /api/v1/system/devices/status
   * Used by /system/pending to poll approval status cleanly without exposing other devices.
   */
  async currentDeviceStatus(req: Request, res: Response): Promise<void> {
    if (!isDatabaseConfigured()) {
      res.locals.sendGateway({ status: 'UNCONFIGURED' });
      return;
    }

    const rawToken = extractDeviceToken(req);
    const session = await DeviceAuthService.resolveByRawToken(rawToken);
    if (!session) {
      res.locals.sendGateway({ status: 'UNKNOWN' });
      return;
    }

    res.locals.sendGateway({
      status: session.device.status,
      approvalCode: session.device.approvalCode,
      deviceName: session.device.deviceName,
    });
  },

  async listDevices(_req: Request, res: Response): Promise<void> {
    const devices = await DeviceAuthService.listAll();
    res.locals.sendGateway({ devices });
  },

  async updateDeviceStatus(req: Request, res: Response): Promise<void> {
    const parsed = deviceStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid target status', 422);
      return;
    }
    await handleTransition(req, res, parsed.data.status);
  },

  async approveDevice(req: Request, res: Response): Promise<void> {
    await handleTransition(req, res, 'APPROVED');
  },

  async setPendingDevice(req: Request, res: Response): Promise<void> {
    await handleTransition(req, res, 'PENDING');
  },

  async rejectDevice(req: Request, res: Response): Promise<void> {
    await handleTransition(req, res, 'REJECTED');
  },

  async revokeDevice(req: Request, res: Response): Promise<void> {
    await handleTransition(req, res, 'REVOKED');
  },

  async listRecords(req: Request, res: Response): Promise<void> {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const records = await VaultService.listRecords(q, status);
    res.locals.sendGateway({ count: records.length, records });
  },

  async createRecord(req: Request, res: Response): Promise<void> {
    const session = res.locals.systemSession as ResolvedDeviceSession;
    const parsed = createRecordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid encrypted record payload', 422);
      return;
    }

    const record = await VaultService.createRecord(
      parsed.data,
      session.user.id,
      session.device.id,
      getClientIp(req)
    );
    res.locals.sendGateway({ record }, 201);
  },

  async listAuditLogs(req: Request, res: Response): Promise<void> {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
    const logs = await AuditService.listRecent(limit);
    res.locals.sendGateway({ count: logs.length, logs });
  },
};
