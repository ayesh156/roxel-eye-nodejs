"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClientIp = getClientIp;
exports.extractDeviceToken = extractDeviceToken;
exports.setDeviceCookie = setDeviceCookie;
exports.noCacheSystemHeaders = noCacheSystemHeaders;
exports.requireApprovedDeviceSSR = requireApprovedDeviceSSR;
exports.requireApprovedDeviceAPI = requireApprovedDeviceAPI;
const env_1 = require("../config/env");
const prisma_1 = require("../config/prisma");
const deviceAuth_service_1 = require("../services/system/deviceAuth.service");
const audit_service_1 = require("../services/system/audit.service");
function getClientIp(req) {
    const fwd = req.headers['x-forwarded-for'];
    if (typeof fwd === 'string' && fwd.trim()) {
        return fwd.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}
function extractDeviceToken(req) {
    const signed = req.signedCookies?.[deviceAuth_service_1.DEVICE_COOKIE_NAME];
    if (typeof signed === 'string' && signed.length > 0)
        return signed;
    const plain = req.cookies?.[deviceAuth_service_1.DEVICE_COOKIE_NAME];
    if (typeof plain === 'string' && plain.length > 0)
        return plain;
    return undefined;
}
function setDeviceCookie(res, rawToken) {
    res.cookie(deviceAuth_service_1.DEVICE_COOKIE_NAME, rawToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env_1.config.nodeEnv === 'production',
        signed: Boolean(env_1.config.system.cookieSecret),
        maxAge: deviceAuth_service_1.DEVICE_COOKIE_MAX_AGE_MS,
        path: '/',
    });
}
/**
 * Prevent browsers and intermediate proxies from caching decrypted /system SSR responses.
 */
function noCacheSystemHeaders(_req, res, next) {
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
async function requireApprovedDeviceSSR(req, res, next) {
    if (!(0, prisma_1.isDatabaseConfigured)()) {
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
        const session = await deviceAuth_service_1.DeviceAuthService.resolveByRawToken(rawToken);
        if (!session) {
            res.redirect('/system/access');
            return;
        }
        if (session.device.status === 'PENDING') {
            res.redirect('/system/pending');
            return;
        }
        if (session.device.status === 'REVOKED' ||
            session.device.status === 'REJECTED' ||
            session.device.revokedAt !== null ||
            !session.user.isActive) {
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
        await deviceAuth_service_1.DeviceAuthService.touchLastSeen(session.device.id, ip);
        // Record auto-login audit event on dashboard entry to keep the audit trail clean and readable.
        if (req.path === '/' || req.path === '') {
            await audit_service_1.AuditService.record({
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
    }
    catch (err) {
        const dbHealth = await (0, prisma_1.checkDatabaseHealth)();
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
async function requireApprovedDeviceAPI(req, res, next) {
    if (!(0, prisma_1.isDatabaseConfigured)()) {
        res.locals.sendGatewayError('MySQL DATABASE_URL is not configured for /system services', 503);
        return;
    }
    try {
        const rawToken = extractDeviceToken(req);
        const session = await deviceAuth_service_1.DeviceAuthService.resolveByRawToken(rawToken);
        if (!session) {
            res.locals.sendGatewayError('Unrecognized device. Register this device at /system/access.', 401);
            return;
        }
        if (session.device.status !== 'APPROVED' ||
            session.device.revokedAt !== null ||
            !session.user.isActive) {
            res.locals.sendGatewayError(`Device access is ${session.device.status}. Explicit admin approval is required.`, 403);
            return;
        }
        await deviceAuth_service_1.DeviceAuthService.touchLastSeen(session.device.id, getClientIp(req));
        res.locals.systemSession = session;
        next();
    }
    catch {
        res.locals.sendGatewayError('Device verification failed due to database error', 503);
    }
}
