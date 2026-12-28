"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GATEWAY_HANDLERS = void 0;
exports.getGatewayRegistrySnapshot = getGatewayRegistrySnapshot;
const env_1 = require("../config/env");
const destination_controller_1 = require("../controllers/destination.controller");
const tour_controller_1 = require("../controllers/tour.controller");
const experience_controller_1 = require("../controllers/experience.controller");
const tailorMade_controller_1 = require("../controllers/tailorMade.controller");
const booking_controller_1 = require("../controllers/booking.controller");
const journal_controller_1 = require("../controllers/journal.controller");
const contact_controller_1 = require("../controllers/contact.controller");
const health_controller_1 = require("../controllers/health.controller");
const systemApi_controller_1 = require("../controllers/system/systemApi.controller");
function getGatewayRegistrySnapshot() {
    return [
        {
            prefix: '/api/v1/destinations',
            service: 'destinations',
            mode: env_1.config.upstreams.destinations ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.destinations ? 'UPSTREAM_DESTINATIONS_URL' : 'DestinationController',
        },
        {
            prefix: '/api/v1/tours',
            service: 'tours',
            mode: env_1.config.upstreams.tours ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.tours ? 'UPSTREAM_TOURS_URL' : 'TourController',
        },
        {
            prefix: '/api/v1/experiences',
            service: 'experiences',
            mode: env_1.config.upstreams.experiences ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.experiences ? 'UPSTREAM_EXPERIENCES_URL' : 'ExperienceController',
        },
        {
            prefix: '/api/v1/tailor-made',
            service: 'pricing',
            mode: env_1.config.upstreams.pricing ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.pricing ? 'UPSTREAM_PRICING_URL' : 'TailorMadeController',
        },
        {
            prefix: '/api/v1/bookings',
            service: 'bookings',
            mode: env_1.config.upstreams.bookings ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.bookings ? 'UPSTREAM_BOOKINGS_URL' : 'BookingController',
        },
        {
            prefix: '/api/v1/journal',
            service: 'journal',
            mode: env_1.config.upstreams.journal ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.journal ? 'UPSTREAM_JOURNAL_URL' : 'JournalController',
        },
        {
            prefix: '/api/v1/contact',
            service: 'contact',
            mode: env_1.config.upstreams.contact ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams.contact ? 'UPSTREAM_CONTACT_URL' : 'ContactController',
        },
        {
            prefix: '/api/v1/system/auth',
            service: 'system-auth',
            mode: env_1.config.upstreams['system-auth'] ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams['system-auth'] ? 'UPSTREAM_SYSTEM_AUTH_URL' : 'SystemApiController',
        },
        {
            prefix: '/api/v1/system/devices',
            service: 'system-devices',
            mode: env_1.config.upstreams['system-devices'] ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams['system-devices'] ? 'UPSTREAM_SYSTEM_DEVICES_URL' : 'SystemApiController',
        },
        {
            prefix: '/api/v1/system/records',
            service: 'system-records',
            mode: env_1.config.upstreams['system-records'] ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams['system-records'] ? 'UPSTREAM_SYSTEM_RECORDS_URL' : 'SystemApiController',
        },
        {
            prefix: '/api/v1/system/audit',
            service: 'system-audit',
            mode: env_1.config.upstreams['system-audit'] ? 'upstream' : 'local-mvc',
            target: env_1.config.upstreams['system-audit'] ? 'UPSTREAM_SYSTEM_AUDIT_URL' : 'SystemApiController',
        },
        {
            prefix: '/api/v1/health',
            service: 'health',
            mode: 'local-mvc',
            target: 'HealthController',
        },
    ];
}
exports.GATEWAY_HANDLERS = {
    destinationsList: destination_controller_1.DestinationController.list,
    destinationsOne: destination_controller_1.DestinationController.getOne,
    toursList: tour_controller_1.TourController.list,
    toursOne: tour_controller_1.TourController.getOne,
    experiencesList: experience_controller_1.ExperienceController.list,
    experiencesOne: experience_controller_1.ExperienceController.getOne,
    tailorMadeOptions: tailorMade_controller_1.TailorMadeController.options,
    tailorMadeEstimate: tailorMade_controller_1.TailorMadeController.estimate,
    bookingsCreate: booking_controller_1.BookingController.create,
    bookingsInquiry: booking_controller_1.BookingController.inquiry,
    journalList: journal_controller_1.JournalController.list,
    journalOne: journal_controller_1.JournalController.getOne,
    contactSubmit: contact_controller_1.ContactController.submit,
    healthStatus: health_controller_1.HealthController.status,
    systemAuthRequest: systemApi_controller_1.SystemApiController.requestDeviceAccess,
    systemDeviceStatus: systemApi_controller_1.SystemApiController.currentDeviceStatus,
    systemDevicesList: systemApi_controller_1.SystemApiController.listDevices,
    systemDeviceStatusUpdate: systemApi_controller_1.SystemApiController.updateDeviceStatus,
    systemDeviceApprove: systemApi_controller_1.SystemApiController.approveDevice,
    systemDevicePending: systemApi_controller_1.SystemApiController.setPendingDevice,
    systemDeviceReject: systemApi_controller_1.SystemApiController.rejectDevice,
    systemDeviceRevoke: systemApi_controller_1.SystemApiController.revokeDevice,
    systemRecordsList: systemApi_controller_1.SystemApiController.listRecords,
    systemRecordsCreate: systemApi_controller_1.SystemApiController.createRecord,
    systemAuditList: systemApi_controller_1.SystemApiController.listAuditLogs,
};
