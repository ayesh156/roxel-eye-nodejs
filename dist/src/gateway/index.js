"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("./middleware");
const registry_1 = require("./registry");
const proxy_1 = require("./proxy");
const deviceGuard_1 = require("../middleware/deviceGuard");
const gatewayRouter = (0, express_1.Router)();
gatewayRouter.use(middleware_1.gatewayEnvelopeMiddleware);
// Destinations
gatewayRouter.get('/destinations', (0, proxy_1.dispatchService)('destinations', registry_1.GATEWAY_HANDLERS.destinationsList));
gatewayRouter.get('/destinations/:slug', (0, proxy_1.dispatchService)('destinations', registry_1.GATEWAY_HANDLERS.destinationsOne));
// Tours
gatewayRouter.get('/tours', (0, proxy_1.dispatchService)('tours', registry_1.GATEWAY_HANDLERS.toursList));
gatewayRouter.get('/tours/:slug', (0, proxy_1.dispatchService)('tours', registry_1.GATEWAY_HANDLERS.toursOne));
// Experiences
gatewayRouter.get('/experiences', (0, proxy_1.dispatchService)('experiences', registry_1.GATEWAY_HANDLERS.experiencesList));
gatewayRouter.get('/experiences/:slug', (0, proxy_1.dispatchService)('experiences', registry_1.GATEWAY_HANDLERS.experiencesOne));
// Tailor-Made Pricing
gatewayRouter.get('/tailor-made/options', (0, proxy_1.dispatchService)('pricing', registry_1.GATEWAY_HANDLERS.tailorMadeOptions));
gatewayRouter.post('/tailor-made/estimate', (0, proxy_1.dispatchService)('pricing', registry_1.GATEWAY_HANDLERS.tailorMadeEstimate));
// Bookings & Inquiries
gatewayRouter.post('/bookings', middleware_1.protectedWriteGuard, (0, proxy_1.dispatchService)('bookings', registry_1.GATEWAY_HANDLERS.bookingsCreate));
gatewayRouter.post('/bookings/inquiry', middleware_1.protectedWriteGuard, (0, proxy_1.dispatchService)('bookings', registry_1.GATEWAY_HANDLERS.bookingsInquiry));
// Journal
gatewayRouter.get('/journal', (0, proxy_1.dispatchService)('journal', registry_1.GATEWAY_HANDLERS.journalList));
gatewayRouter.get('/journal/:slug', (0, proxy_1.dispatchService)('journal', registry_1.GATEWAY_HANDLERS.journalOne));
// Contact
gatewayRouter.post('/contact', (0, proxy_1.dispatchService)('contact', registry_1.GATEWAY_HANDLERS.contactSubmit));
// Protected /system Operations Services (Device-Permission Enforced)
gatewayRouter.post('/system/auth/request', (0, proxy_1.dispatchService)('system-auth', registry_1.GATEWAY_HANDLERS.systemAuthRequest));
gatewayRouter.get('/system/devices/status', (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceStatus));
gatewayRouter.get('/system/devices', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDevicesList));
gatewayRouter.patch('/system/devices/:id/status', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceStatusUpdate));
gatewayRouter.post('/system/devices/:id/approve', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceApprove));
gatewayRouter.post('/system/devices/:id/restore', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceApprove));
gatewayRouter.post('/system/devices/:id/pending', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDevicePending));
gatewayRouter.post('/system/devices/:id/reject', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceReject));
gatewayRouter.post('/system/devices/:id/revoke', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-devices', registry_1.GATEWAY_HANDLERS.systemDeviceRevoke));
gatewayRouter.get('/system/records', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-records', registry_1.GATEWAY_HANDLERS.systemRecordsList));
gatewayRouter.post('/system/records', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-records', registry_1.GATEWAY_HANDLERS.systemRecordsCreate));
gatewayRouter.get('/system/audit', deviceGuard_1.requireApprovedDeviceAPI, (0, proxy_1.dispatchService)('system-audit', registry_1.GATEWAY_HANDLERS.systemAuditList));
// Health & Registry Inspection
gatewayRouter.get('/health', (0, proxy_1.dispatchService)('health', registry_1.GATEWAY_HANDLERS.healthStatus));
// Catch-all 404 inside /api/v1
gatewayRouter.use((_req, res) => {
    res.locals.sendGatewayError('Unknown API Gateway route', 404);
});
exports.default = gatewayRouter;
