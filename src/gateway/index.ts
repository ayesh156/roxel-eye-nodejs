import { Router } from 'express';
import { gatewayEnvelopeMiddleware, protectedWriteGuard } from './middleware';
import { GATEWAY_HANDLERS } from './registry';
import { dispatchService } from './proxy';
import { requireApprovedDeviceAPI } from '../middleware/deviceGuard';

const gatewayRouter = Router();

gatewayRouter.use(gatewayEnvelopeMiddleware);

// Destinations
gatewayRouter.get('/destinations', dispatchService('destinations', GATEWAY_HANDLERS.destinationsList));
gatewayRouter.get('/destinations/:slug', dispatchService('destinations', GATEWAY_HANDLERS.destinationsOne));

// Tours
gatewayRouter.get('/tours', dispatchService('tours', GATEWAY_HANDLERS.toursList));
gatewayRouter.get('/tours/:slug', dispatchService('tours', GATEWAY_HANDLERS.toursOne));

// Experiences
gatewayRouter.get('/experiences', dispatchService('experiences', GATEWAY_HANDLERS.experiencesList));
gatewayRouter.get('/experiences/:slug', dispatchService('experiences', GATEWAY_HANDLERS.experiencesOne));

// Tailor-Made Pricing
gatewayRouter.get('/tailor-made/options', dispatchService('pricing', GATEWAY_HANDLERS.tailorMadeOptions));
gatewayRouter.post('/tailor-made/estimate', dispatchService('pricing', GATEWAY_HANDLERS.tailorMadeEstimate));

// Bookings & Inquiries
gatewayRouter.post('/bookings', protectedWriteGuard, dispatchService('bookings', GATEWAY_HANDLERS.bookingsCreate));
gatewayRouter.post('/bookings/inquiry', protectedWriteGuard, dispatchService('bookings', GATEWAY_HANDLERS.bookingsInquiry));

// Journal
gatewayRouter.get('/journal', dispatchService('journal', GATEWAY_HANDLERS.journalList));
gatewayRouter.get('/journal/:slug', dispatchService('journal', GATEWAY_HANDLERS.journalOne));

// Contact
gatewayRouter.post('/contact', dispatchService('contact', GATEWAY_HANDLERS.contactSubmit));

// Protected /system Operations Services (Device-Permission Enforced)
gatewayRouter.post('/system/auth/request', dispatchService('system-auth', GATEWAY_HANDLERS.systemAuthRequest));
gatewayRouter.get('/system/devices/status', dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceStatus));
gatewayRouter.get('/system/devices', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDevicesList));
gatewayRouter.patch('/system/devices/:id/status', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceStatusUpdate));
gatewayRouter.post('/system/devices/:id/approve', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceApprove));
gatewayRouter.post('/system/devices/:id/restore', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceApprove));
gatewayRouter.post('/system/devices/:id/pending', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDevicePending));
gatewayRouter.post('/system/devices/:id/reject', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceReject));
gatewayRouter.post('/system/devices/:id/revoke', requireApprovedDeviceAPI, dispatchService('system-devices', GATEWAY_HANDLERS.systemDeviceRevoke));
gatewayRouter.get('/system/records', requireApprovedDeviceAPI, dispatchService('system-records', GATEWAY_HANDLERS.systemRecordsList));
gatewayRouter.post('/system/records', requireApprovedDeviceAPI, dispatchService('system-records', GATEWAY_HANDLERS.systemRecordsCreate));
gatewayRouter.get('/system/audit', requireApprovedDeviceAPI, dispatchService('system-audit', GATEWAY_HANDLERS.systemAuditList));

// Health & Registry Inspection
gatewayRouter.get('/health', dispatchService('health', GATEWAY_HANDLERS.healthStatus));

// Catch-all 404 inside /api/v1
gatewayRouter.use((_req, res) => {
  res.locals.sendGatewayError('Unknown API Gateway route', 404);
});

export default gatewayRouter;
