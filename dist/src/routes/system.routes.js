"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const systemPage_controller_1 = require("../controllers/system/systemPage.controller");
const deviceGuard_1 = require("../middleware/deviceGuard");
const systemRouter = (0, express_1.Router)();
// Never allow browsers or proxies to cache decrypted /system SSR pages
systemRouter.use(deviceGuard_1.noCacheSystemHeaders);
// Publicly reachable device-registration & approval-waiting gates
systemRouter.get('/access', systemPage_controller_1.SystemPageController.accessPage);
systemRouter.post('/access', systemPage_controller_1.SystemPageController.submitAccessRequest);
systemRouter.get('/login', (_req, res) => res.redirect('/system/access'));
systemRouter.get('/pending', systemPage_controller_1.SystemPageController.pendingPage);
// Protected SSR operations routes (auto-login for approved devices)
systemRouter.get('/', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.dashboard);
systemRouter.get('/records', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.records);
systemRouter.post('/records', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.createRecord);
systemRouter.get('/devices', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.devices);
systemRouter.post('/devices/:id/approve', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.approveDevice);
systemRouter.post('/devices/:id/restore', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.approveDevice);
systemRouter.post('/devices/:id/pending', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.setPendingDevice);
systemRouter.post('/devices/:id/reject', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.rejectDevice);
systemRouter.post('/devices/:id/revoke', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.revokeDevice);
systemRouter.get('/audit', deviceGuard_1.requireApprovedDeviceSSR, systemPage_controller_1.SystemPageController.audit);
exports.default = systemRouter;
