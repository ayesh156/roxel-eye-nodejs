"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: Number(process.env.PORT || 3000),
    nodeEnv: process.env.NODE_ENV || 'development',
    enableGatewayLab: process.env.ENABLE_GATEWAY_LAB !== 'false',
    gatewayAuthToken: process.env.GATEWAY_AUTH_TOKEN || '',
    upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS || 5000),
    databaseUrl: process.env.DATABASE_URL || '',
    system: {
        encryptionKey: process.env.SYSTEM_ENCRYPTION_KEY || '',
        blindIndexKey: process.env.SYSTEM_BLIND_INDEX_KEY || '',
        bootstrapKey: process.env.SYSTEM_BOOTSTRAP_KEY || '',
        // Signed cookies fall back to an ephemeral secret only in dev when unset; production should set SYSTEM_COOKIE_SECRET.
        cookieSecret: process.env.SYSTEM_COOKIE_SECRET || process.env.GATEWAY_AUTH_TOKEN || '',
        timezone: 'Asia/Colombo',
    },
    upstreams: {
        destinations: process.env.UPSTREAM_DESTINATIONS_URL || undefined,
        tours: process.env.UPSTREAM_TOURS_URL || undefined,
        experiences: process.env.UPSTREAM_EXPERIENCES_URL || undefined,
        pricing: process.env.UPSTREAM_PRICING_URL || undefined,
        bookings: process.env.UPSTREAM_BOOKINGS_URL || undefined,
        journal: process.env.UPSTREAM_JOURNAL_URL || undefined,
        contact: process.env.UPSTREAM_CONTACT_URL || undefined,
        'system-auth': process.env.UPSTREAM_SYSTEM_AUTH_URL || undefined,
        'system-devices': process.env.UPSTREAM_SYSTEM_DEVICES_URL || undefined,
        'system-records': process.env.UPSTREAM_SYSTEM_RECORDS_URL || undefined,
        'system-audit': process.env.UPSTREAM_SYSTEM_AUDIT_URL || undefined,
    },
};
