import { NextFunction, Request, Response } from 'express';
import { config } from '../config/env';
import { checkDatabaseHealth, isDatabaseConfigured } from '../config/prisma';
import {
  DEVICE_COOKIE_MAX_AGE_MS,
  DEVICE_COOKIE_NAME,
  DeviceAuthService,
  ResolvedDeviceSession,
} from '../services/system/deviceAuth.service';
import { AuditService } from '../services/system/audit.service';

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

export function extractDeviceToken(req: Request): string | undefined {
  const signed = req.signedCookies?.[DEVICE_COOKIE_NAME];
  if (typeof signed === 'string' && signed.length > 0) return signed;
  const plain = req.cookies?.[DEVICE_COOKIE_NAME];
  if (typeof plain === 'string' && plain.length > 0) return plain;
  return undefined;
}

export function setDeviceCookie(res: Response, rawToken: string): void {
  res.cookie(DEVICE_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    signed: Boolean(config.system.cookieSecret),
    maxAge: DEVICE_COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

/**
 * Prevent browsers and intermediate proxies from caching decrypted /system SSR responses.
 */
export function noCacheSystemHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

/**
 * SSR Guard for /system/* views.
 * - Approved devices are auto-logged in seamlessly without repeated credential prompts.
 * - Pending devices are routed to /system/pending.
 * - Unrecognized devices are routed to /system/access.
 * - Revoked/rejected devices receive a strict 403 block.
 */
export async function requireApprovedDeviceSSR(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isDatabaseConfigured()) {
    res.status(503).render('system/setup-required', {
      title: 'Database Setup Required — Serendia System',
      description: 'MySQL DATABASE_URL is not configured yet.',
      activePath: '/system',
      dbHealth: { configured: false, connected: false, error: 'DATABASE_URL is not configured in .env' },
    });
    return;
  }

  try {
    const rawToken = extractDeviceToken(req);
    const session: ResolvedDeviceSession | null = await DeviceAuthService.resolveByRawToken(rawToken);

    if (!session) {
      res.redirect('/system/access');
      return;
    }

    if (session.device.status === 'PENDING') {
      res.redirect('/system/pending');
      return;
    }

    if (
      session.device.status === 'REVOKED' ||
      session.device.status === 'REJECTED' ||
      session.device.revokedAt !== null ||
      !session.user.isActive
    ) {
      res.status(403).render('system/revoked', {
        title: 'Device Access Revoked — Serendia System',
        description: 'This device is not authorized to access /system.',
        activePath: '/system',
        device: session.device,
      });
      return;
    }

    if (session.device.status !== 'APPROVED') {
      res.redirect('/system/access');
      return;
    }

    const ip = getClientIp(req);
    await DeviceAuthService.touchLastSeen(session.device.id, ip);

    // Record auto-login audit event on dashboard entry to keep the audit trail clean and readable.
    if (req.path === '/' || req.path === '') {
      await AuditService.record({
        actorUserId: session.user.id,
        deviceId: session.device.id,
        action: 'DEVICE_AUTO_LOGIN',
        resource: '/system',
        status: 'SUCCESS',
        ipAddress: ip,
        metadata: { deviceName: session.device.deviceName },
      });
    }

    res.locals.systemSession = session;
    next();
  } catch (err) {
    const dbHealth = await checkDatabaseHealth();
    if (!dbHealth.connected) {
      res.status(503).render('system/setup-required', {
        title: 'Database Connection Unavailable — Serendia System',
        description: 'Unable to reach MySQL for device verification.',
        activePath: '/system',
        dbHealth,
      });
      return;
    }
    next(err);
  }
}

/**
 * API Gateway Guard for protected /api/v1/system/* endpoints.
 */
export async function requireApprovedDeviceAPI(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isDatabaseConfigured()) {
    res.locals.sendGatewayError('MySQL DATABASE_URL is not configured for /system services', 503);
    return;
  }

  try {
    const rawToken = extractDeviceToken(req);
    const session = await DeviceAuthService.resolveByRawToken(rawToken);

    if (!session) {
      res.locals.sendGatewayError('Unrecognized device. Register this device at /system/access.', 401);
      return;
    }

    if (
      session.device.status !== 'APPROVED' ||
      session.device.revokedAt !== null ||
      !session.user.isActive
    ) {
      res.locals.sendGatewayError(
        `Device access is ${session.device.status}. Explicit admin approval is required.`,
        403
      );
      return;
    }

    await DeviceAuthService.touchLastSeen(session.device.id, getClientIp(req));
    res.locals.systemSession = session;
    next();
  } catch {
    res.locals.sendGatewayError('Device verification failed due to database error', 503);
  }
}
