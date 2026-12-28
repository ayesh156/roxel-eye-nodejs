import { Router } from 'express';
import { SystemPageController } from '../controllers/system/systemPage.controller';
import {
  noCacheSystemHeaders,
  requireApprovedDeviceSSR,
} from '../middleware/deviceGuard';

const systemRouter = Router();

// Never allow browsers or proxies to cache decrypted /system SSR pages
systemRouter.use(noCacheSystemHeaders);

// Publicly reachable device-registration & approval-waiting gates
systemRouter.get('/access', SystemPageController.accessPage);
systemRouter.post('/access', SystemPageController.submitAccessRequest);
systemRouter.get('/login', (_req, res) => res.redirect('/system/access'));
systemRouter.get('/pending', SystemPageController.pendingPage);

// Protected SSR operations routes (auto-login for approved devices)
systemRouter.get('/', requireApprovedDeviceSSR, SystemPageController.dashboard);
systemRouter.get('/records', requireApprovedDeviceSSR, SystemPageController.records);
systemRouter.post('/records', requireApprovedDeviceSSR, SystemPageController.createRecord);
systemRouter.get('/devices', requireApprovedDeviceSSR, SystemPageController.devices);
systemRouter.post('/devices/:id/approve', requireApprovedDeviceSSR, SystemPageController.approveDevice);
systemRouter.post('/devices/:id/restore', requireApprovedDeviceSSR, SystemPageController.approveDevice);
systemRouter.post('/devices/:id/pending', requireApprovedDeviceSSR, SystemPageController.setPendingDevice);
systemRouter.post('/devices/:id/reject', requireApprovedDeviceSSR, SystemPageController.rejectDevice);
systemRouter.post('/devices/:id/revoke', requireApprovedDeviceSSR, SystemPageController.revokeDevice);
systemRouter.get('/audit', requireApprovedDeviceSSR, SystemPageController.audit);

export default systemRouter;
