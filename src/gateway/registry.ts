import { RequestHandler } from 'express';
import { config } from '../config/env';
import { DestinationController } from '../controllers/destination.controller';
import { TourController } from '../controllers/tour.controller';
import { ExperienceController } from '../controllers/experience.controller';
import { TailorMadeController } from '../controllers/tailorMade.controller';
import { BookingController } from '../controllers/booking.controller';
import { JournalController } from '../controllers/journal.controller';
import { ContactController } from '../controllers/contact.controller';
import { HealthController } from '../controllers/health.controller';
import { SystemApiController } from '../controllers/system/systemApi.controller';

export type ServiceName =
  | 'destinations'
  | 'tours'
  | 'experiences'
  | 'pricing'
  | 'bookings'
  | 'journal'
  | 'contact'
  | 'health'
  | 'system-auth'
  | 'system-devices'
  | 'system-records'
  | 'system-audit';

export interface GatewayRouteEntry {
  service: ServiceName;
  upstreamUrl?: string;
  targetLabel: string;
  localHandler: RequestHandler;
}

export function getGatewayRegistrySnapshot() {
  return [
    {
      prefix: '/api/v1/destinations',
      service: 'destinations',
      mode: config.upstreams.destinations ? 'upstream' : 'local-mvc',
      target: config.upstreams.destinations ? 'UPSTREAM_DESTINATIONS_URL' : 'DestinationController',
    },
    {
      prefix: '/api/v1/tours',
      service: 'tours',
      mode: config.upstreams.tours ? 'upstream' : 'local-mvc',
      target: config.upstreams.tours ? 'UPSTREAM_TOURS_URL' : 'TourController',
    },
    {
      prefix: '/api/v1/experiences',
      service: 'experiences',
      mode: config.upstreams.experiences ? 'upstream' : 'local-mvc',
      target: config.upstreams.experiences ? 'UPSTREAM_EXPERIENCES_URL' : 'ExperienceController',
    },
    {
      prefix: '/api/v1/tailor-made',
      service: 'pricing',
      mode: config.upstreams.pricing ? 'upstream' : 'local-mvc',
      target: config.upstreams.pricing ? 'UPSTREAM_PRICING_URL' : 'TailorMadeController',
    },
    {
      prefix: '/api/v1/bookings',
      service: 'bookings',
      mode: config.upstreams.bookings ? 'upstream' : 'local-mvc',
      target: config.upstreams.bookings ? 'UPSTREAM_BOOKINGS_URL' : 'BookingController',
    },
    {
      prefix: '/api/v1/journal',
      service: 'journal',
      mode: config.upstreams.journal ? 'upstream' : 'local-mvc',
      target: config.upstreams.journal ? 'UPSTREAM_JOURNAL_URL' : 'JournalController',
    },
    {
      prefix: '/api/v1/contact',
      service: 'contact',
      mode: config.upstreams.contact ? 'upstream' : 'local-mvc',
      target: config.upstreams.contact ? 'UPSTREAM_CONTACT_URL' : 'ContactController',
    },
    {
      prefix: '/api/v1/system/auth',
      service: 'system-auth',
      mode: config.upstreams['system-auth'] ? 'upstream' : 'local-mvc',
      target: config.upstreams['system-auth'] ? 'UPSTREAM_SYSTEM_AUTH_URL' : 'SystemApiController',
    },
    {
      prefix: '/api/v1/system/devices',
      service: 'system-devices',
      mode: config.upstreams['system-devices'] ? 'upstream' : 'local-mvc',
      target: config.upstreams['system-devices'] ? 'UPSTREAM_SYSTEM_DEVICES_URL' : 'SystemApiController',
    },
    {
      prefix: '/api/v1/system/records',
      service: 'system-records',
      mode: config.upstreams['system-records'] ? 'upstream' : 'local-mvc',
      target: config.upstreams['system-records'] ? 'UPSTREAM_SYSTEM_RECORDS_URL' : 'SystemApiController',
    },
    {
      prefix: '/api/v1/system/audit',
      service: 'system-audit',
      mode: config.upstreams['system-audit'] ? 'upstream' : 'local-mvc',
      target: config.upstreams['system-audit'] ? 'UPSTREAM_SYSTEM_AUDIT_URL' : 'SystemApiController',
    },
    {
      prefix: '/api/v1/health',
      service: 'health',
      mode: 'local-mvc',
      target: 'HealthController',
    },
  ];
}

export const GATEWAY_HANDLERS = {
  destinationsList: DestinationController.list,
  destinationsOne: DestinationController.getOne,
  toursList: TourController.list,
  toursOne: TourController.getOne,
  experiencesList: ExperienceController.list,
  experiencesOne: ExperienceController.getOne,
  tailorMadeOptions: TailorMadeController.options,
  tailorMadeEstimate: TailorMadeController.estimate,
  bookingsCreate: BookingController.create,
  bookingsInquiry: BookingController.inquiry,
  journalList: JournalController.list,
  journalOne: JournalController.getOne,
  contactSubmit: ContactController.submit,
  healthStatus: HealthController.status,
  systemAuthRequest: SystemApiController.requestDeviceAccess,
  systemDeviceStatus: SystemApiController.currentDeviceStatus,
  systemDevicesList: SystemApiController.listDevices,
  systemDeviceStatusUpdate: SystemApiController.updateDeviceStatus,
  systemDeviceApprove: SystemApiController.approveDevice,
  systemDevicePending: SystemApiController.setPendingDevice,
  systemDeviceReject: SystemApiController.rejectDevice,
  systemDeviceRevoke: SystemApiController.revokeDevice,
  systemRecordsList: SystemApiController.listRecords,
  systemRecordsCreate: SystemApiController.createRecord,
  systemAuditList: SystemApiController.listAuditLogs,
};
