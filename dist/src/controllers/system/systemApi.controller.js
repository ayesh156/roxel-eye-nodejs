"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemApiController = void 0;
const zod_1 = require("zod");
const crypto_service_1 = require("../../security/crypto.service");
const prisma_1 = require("../../config/prisma");
const deviceGuard_1 = require("../../middleware/deviceGuard");
const deviceAuth_service_1 = require("../../services/system/deviceAuth.service");
const vault_service_1 = require("../../services/system/vault.service");
const audit_service_1 = require("../../services/system/audit.service");
const requestDeviceSchema = zod_1.z.object({
    deviceName: zod_1.z.string().trim().min(2).max(120),
    email: zod_1.z.string().trim().email().max(190),
    fullName: zod_1.z.string().trim().max(120).optional(),
    bootstrapKey: zod_1.z.string().trim().max(256).optional(),
});
const deviceStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['APPROVED', 'PENDING', 'REVOKED', 'REJECTED']),
});
const createRecordSchema = zod_1.z.object({
    clientName: zod_1.z.string().trim().min(2).max(140),
    email: zod_1.z.string().trim().email().max(190),
    phone: zod_1.z.string().trim().min(5, 'Phone number is required').max(60),
    passportOrId: zod_1.z.string().trim().max(80).optional(),
    itineraryNotes: zod_1.z.string().trim().max(1200).optional(),
    destinationSummary: zod_1.z.string().trim().min(2).max(200),
    totalAmountUsd: zod_1.z.coerce.number().min(0).max(1000000),
    advancePaidUsd: zod_1.z.coerce.number().min(0).max(1000000),
    status: zod_1.z.enum(['CONFIRMED', 'IN_PROGRESS', 'PAID_IN_FULL', 'PENDING']).optional(),
});
async function handleTransition(req, res, targetStatus) {
    const session = res.locals.systemSession;
    const deviceId = String(req.params.id || '');
    try {
        const updated = await deviceAuth_service_1.DeviceAuthService.updateDeviceStatus(deviceId, targetStatus, session.user.id, session.device.id, (0, deviceGuard_1.getClientIp)(req));
        res.locals.sendGateway({ device: updated });
    }
    catch (err) {
        if (err instanceof deviceAuth_service_1.DeviceTransitionError) {
            res.locals.sendGatewayError(err.message, err.statusCode);
            return;
        }
        throw err;
    }
}
exports.SystemApiController = {
    /**
     * POST /api/v1/system/auth/request
     * Publicly reachable only to register an unrecognized device as PENDING (or bootstrap).
     */
    async requestDeviceAccess(req, res) {
        if (!(0, prisma_1.isDatabaseConfigured)()) {
            res.locals.sendGatewayError('Database is not configured yet.', 503);
            return;
        }
        const parsed = requestDeviceSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid device request payload', 422);
            return;
        }
        let rawToken = (0, deviceGuard_1.extractDeviceToken)(req);
        if (!rawToken) {
            rawToken = crypto_service_1.CryptoService.generateDeviceToken();
            (0, deviceGuard_1.setDeviceCookie)(res, rawToken);
        }
        const result = await deviceAuth_service_1.DeviceAuthService.requestAccess({
            rawToken,
            deviceName: parsed.data.deviceName,
            email: parsed.data.email,
            fullName: parsed.data.fullName,
            userAgent: req.headers['user-agent'] || 'Unknown',
            ip: (0, deviceGuard_1.getClientIp)(req),
            bootstrapKey: parsed.data.bootstrapKey,
        });
        res.locals.sendGateway(result, result.status === 'APPROVED' ? 200 : 202);
    },
    /**
     * GET /api/v1/system/devices/status
     * Used by /system/pending to poll approval status cleanly without exposing other devices.
     */
    async currentDeviceStatus(req, res) {
        if (!(0, prisma_1.isDatabaseConfigured)()) {
            res.locals.sendGateway({ status: 'UNCONFIGURED' });
            return;
        }
        const rawToken = (0, deviceGuard_1.extractDeviceToken)(req);
        const session = await deviceAuth_service_1.DeviceAuthService.resolveByRawToken(rawToken);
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
    async listDevices(_req, res) {
        const devices = await deviceAuth_service_1.DeviceAuthService.listAll();
        res.locals.sendGateway({ devices });
    },
    async updateDeviceStatus(req, res) {
        const parsed = deviceStatusSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid target status', 422);
            return;
        }
        await handleTransition(req, res, parsed.data.status);
    },
    async approveDevice(req, res) {
        await handleTransition(req, res, 'APPROVED');
    },
    async setPendingDevice(req, res) {
        await handleTransition(req, res, 'PENDING');
    },
    async rejectDevice(req, res) {
        await handleTransition(req, res, 'REJECTED');
    },
    async revokeDevice(req, res) {
        await handleTransition(req, res, 'REVOKED');
    },
    async listRecords(req, res) {
        const q = typeof req.query.q === 'string' ? req.query.q : undefined;
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        const records = await vault_service_1.VaultService.listRecords(q, status);
        res.locals.sendGateway({ count: records.length, records });
    },
    async createRecord(req, res) {
        const session = res.locals.systemSession;
        const parsed = createRecordSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid encrypted record payload', 422);
            return;
        }
        const record = await vault_service_1.VaultService.createRecord(parsed.data, session.user.id, session.device.id, (0, deviceGuard_1.getClientIp)(req));
        res.locals.sendGateway({ record }, 201);
    },
    async listAuditLogs(req, res) {
        const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
        const logs = await audit_service_1.AuditService.listRecent(limit);
        res.locals.sendGateway({ count: logs.length, logs });
    },
};
