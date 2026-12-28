"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemPageController = void 0;
const zod_1 = require("zod");
const env_1 = require("../../config/env");
const prisma_1 = require("../../config/prisma");
const crypto_service_1 = require("../../security/crypto.service");
const time_1 = require("../../security/time");
const deviceGuard_1 = require("../../middleware/deviceGuard");
const deviceAuth_service_1 = require("../../services/system/deviceAuth.service");
const vault_service_1 = require("../../services/system/vault.service");
const audit_service_1 = require("../../services/system/audit.service");
const registry_1 = require("../../gateway/registry");
const accessFormSchema = zod_1.z.object({
    deviceName: zod_1.z.string().trim().min(2, 'Please provide a recognizable device name').max(120),
    email: zod_1.z.string().trim().email('Please enter a valid operator email'),
    fullName: zod_1.z.string().trim().max(120).optional(),
    bootstrapKey: zod_1.z.string().trim().max(256).optional(),
});
const recordFormSchema = zod_1.z.object({
    clientName: zod_1.z.string().trim().min(2, 'Client name is required').max(140),
    email: zod_1.z.string().trim().email('Valid client email is required'),
    phone: zod_1.z.string().trim().min(5, 'Phone number is required').max(60),
    passportOrId: zod_1.z.string().trim().max(80).optional(),
    itineraryNotes: zod_1.z.string().trim().max(1200).optional(),
    destinationSummary: zod_1.z.string().trim().min(2, 'Destination summary is required').max(200),
    totalAmountUsd: zod_1.z.coerce.number().min(0).max(1000000),
    advancePaidUsd: zod_1.z.coerce.number().min(0).max(1000000),
    status: zod_1.z.enum(['CONFIRMED', 'IN_PROGRESS', 'PAID_IN_FULL', 'PENDING']).optional(),
});
function systemLocals(activePath, title, description, res) {
    return {
        title,
        description,
        activePath,
        enableGatewayLab: env_1.config.enableGatewayLab,
        systemSession: res.locals.systemSession,
        colomboNow: (0, time_1.nowColomboIso)(),
        cryptoConfigured: crypto_service_1.CryptoService.isConfigured(),
    };
}
async function transitionDeviceFromSSR(req, res, targetStatus, noticeLabel) {
    const session = res.locals.systemSession;
    try {
        await deviceAuth_service_1.DeviceAuthService.updateDeviceStatus(String(req.params.id || ''), targetStatus, session.user.id, session.device.id, (0, deviceGuard_1.getClientIp)(req));
        res.redirect(`/system/devices?notice=${encodeURIComponent(noticeLabel)}`);
    }
    catch (err) {
        if (err instanceof deviceAuth_service_1.DeviceTransitionError) {
            res.redirect(`/system/devices?error=${encodeURIComponent(err.message)}`);
            return;
        }
        throw err;
    }
}
exports.SystemPageController = {
    async dashboard(_req, res) {
        const [summary, recentLogs, dbHealth] = await Promise.all([
            vault_service_1.VaultService.getDashboardSummary(),
            audit_service_1.AuditService.listRecent(8),
            (0, prisma_1.checkDatabaseHealth)(),
        ]);
        const gatewaySystemRoutes = (0, registry_1.getGatewayRegistrySnapshot)().filter((r) => r.prefix.startsWith('/api/v1/system'));
        res.render('system/dashboard', {
            ...systemLocals('/system', 'Operations Console — Serendia System', 'Encrypted internal operations dashboard protected by device authorization.', res),
            summary,
            recentLogs,
            dbHealth,
            gatewaySystemRoutes,
        });
    },
    async records(req, res) {
        const search = typeof req.query.q === 'string' ? req.query.q : '';
        const statusFilter = typeof req.query.status === 'string' ? req.query.status.toUpperCase() : 'ALL';
        const created = req.query.created === '1';
        const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';
        const session = res.locals.systemSession;
        const records = await vault_service_1.VaultService.listRecords(search, statusFilter);
        await audit_service_1.AuditService.record({
            actorUserId: session.user.id,
            deviceId: session.device.id,
            action: 'VAULT_SSR_DECRYPT_VIEW',
            resource: '/system/records',
            status: 'SUCCESS',
            ipAddress: (0, deviceGuard_1.getClientIp)(req),
            metadata: { recordCount: records.length, searched: Boolean(search), statusFilter },
        });
        res.render('system/records', {
            ...systemLocals('/system/records', 'Encrypted Client Vault — Serendia System', 'AES-256-GCM encrypted MySQL records decrypted on-demand for SSR.', res),
            records,
            search,
            statusFilter,
            created,
            errorMsg,
        });
    },
    async createRecord(req, res) {
        const session = res.locals.systemSession;
        const parsed = recordFormSchema.safeParse(req.body);
        if (!parsed.success) {
            const msg = encodeURIComponent(parsed.error.issues[0]?.message || 'Invalid record input');
            res.redirect(`/system/records?error=${msg}`);
            return;
        }
        await vault_service_1.VaultService.createRecord(parsed.data, session.user.id, session.device.id, (0, deviceGuard_1.getClientIp)(req));
        res.redirect('/system/records?created=1');
    },
    async devices(req, res) {
        const allDevices = await deviceAuth_service_1.DeviceAuthService.listAll();
        const filter = typeof req.query.filter === 'string' ? req.query.filter.toUpperCase() : 'ALL';
        const notice = typeof req.query.notice === 'string' ? req.query.notice : '';
        const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';
        const counts = {
            ALL: allDevices.length,
            APPROVED: allDevices.filter((d) => d.status === 'APPROVED').length,
            PENDING: allDevices.filter((d) => d.status === 'PENDING').length,
            REVOKED: allDevices.filter((d) => d.status === 'REVOKED' || d.status === 'REJECTED').length,
        };
        const devices = filter === 'APPROVED'
            ? allDevices.filter((d) => d.status === 'APPROVED')
            : filter === 'PENDING'
                ? allDevices.filter((d) => d.status === 'PENDING')
                : filter === 'REVOKED'
                    ? allDevices.filter((d) => d.status === 'REVOKED' || d.status === 'REJECTED')
                    : allDevices;
        res.render('system/devices', {
            ...systemLocals('/system/devices', 'Device Permission Center — Serendia System', 'Approve, pause, reject, or revoke physical devices for /system auto-login.', res),
            devices,
            counts,
            activeFilter: filter,
            notice,
            errorMsg,
        });
    },
    async approveDevice(req, res) {
        await transitionDeviceFromSSR(req, res, 'APPROVED', 'approved');
    },
    async setPendingDevice(req, res) {
        await transitionDeviceFromSSR(req, res, 'PENDING', 'moved to pending');
    },
    async rejectDevice(req, res) {
        await transitionDeviceFromSSR(req, res, 'REJECTED', 'rejected');
    },
    async revokeDevice(req, res) {
        await transitionDeviceFromSSR(req, res, 'REVOKED', 'revoked');
    },
    async audit(_req, res) {
        const logs = await audit_service_1.AuditService.listRecent(75);
        res.render('system/audit', {
            ...systemLocals('/system/audit', 'Security Audit Trail — Serendia System', 'Chronological Asia/Colombo security and decryption audit log.', res),
            logs,
        });
    },
    async accessPage(req, res) {
        if (!(0, prisma_1.isDatabaseConfigured)()) {
            res.status(503).render('system/setup-required', {
                title: 'Database Setup Required — Serendia System',
                description: 'MySQL DATABASE_URL is not configured yet.',
                activePath: '/system',
                dbHealth: { configured: false, connected: false, error: 'DATABASE_URL is not configured in .env' },
            });
            return;
        }
        const rawToken = (0, deviceGuard_1.extractDeviceToken)(req);
        const existing = await deviceAuth_service_1.DeviceAuthService.resolveByRawToken(rawToken);
        if (existing?.device.status === 'APPROVED' && existing.device.revokedAt === null) {
            res.redirect('/system');
            return;
        }
        if (existing?.device.status === 'PENDING') {
            res.redirect('/system/pending');
            return;
        }
        const canBootstrap = await deviceAuth_service_1.DeviceAuthService.canBootstrapAdminDevice();
        const errorMsg = typeof req.query.error === 'string' ? req.query.error : '';
        res.render('system/access', {
            ...systemLocals('/system/access', 'Device Authorization — Serendia System', 'Identify this device to request /system access.', res),
            canBootstrap,
            errorMsg,
        });
    },
    async submitAccessRequest(req, res) {
        if (!(0, prisma_1.isDatabaseConfigured)()) {
            res.redirect('/system');
            return;
        }
        const parsed = accessFormSchema.safeParse(req.body);
        if (!parsed.success) {
            const msg = encodeURIComponent(parsed.error.issues[0]?.message || 'Invalid form input');
            res.redirect(`/system/access?error=${msg}`);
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
        if (result.status === 'APPROVED') {
            res.redirect('/system');
            return;
        }
        res.redirect('/system/pending');
    },
    async pendingPage(req, res) {
        if (!(0, prisma_1.isDatabaseConfigured)()) {
            res.redirect('/system');
            return;
        }
        const rawToken = (0, deviceGuard_1.extractDeviceToken)(req);
        const session = await deviceAuth_service_1.DeviceAuthService.resolveByRawToken(rawToken);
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
            ...systemLocals('/system/pending', 'Awaiting Device Approval — Serendia System', 'Your device is pending administrator approval.', res),
            device: session.device,
            operatorEmail: session.user.email,
        });
    },
};
