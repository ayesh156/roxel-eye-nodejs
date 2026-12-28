"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.gatewayEnvelopeMiddleware = gatewayEnvelopeMiddleware;
exports.protectedWriteGuard = protectedWriteGuard;
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const INSTANCE_ID = process.env.VERCEL_REGION
    ? `gw-${process.env.VERCEL_REGION}-${crypto_1.default.randomBytes(2).toString('hex')}`
    : `gw-replica-${crypto_1.default.randomBytes(2).toString('hex')}`;
function gatewayEnvelopeMiddleware(req, res, next) {
    const start = Date.now();
    const requestId = (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
        `req-${crypto_1.default.randomUUID().slice(0, 8)}`;
    res.setHeader('x-request-id', requestId);
    res.locals.requestId = requestId;
    res.locals.gatewaySource = 'local-mvc';
    res.locals.gatewayServiceTarget = undefined;
    res.locals.sendGateway = (data, statusCode = 200) => {
        const latency = Date.now() - start;
        res.status(statusCode).json({
            success: true,
            data,
            error: null,
            meta: {
                requestId,
                gatewayLatencyMs: latency,
                source: res.locals.gatewaySource || 'local-mvc',
                gatewayInstanceId: INSTANCE_ID,
                ...(res.locals.gatewayServiceTarget ? { routedTarget: res.locals.gatewayServiceTarget } : {}),
            },
        });
    };
    res.locals.sendGatewayError = (error, statusCode = 400) => {
        const latency = Date.now() - start;
        res.status(statusCode).json({
            success: false,
            data: null,
            error,
            meta: {
                requestId,
                gatewayLatencyMs: latency,
                source: res.locals.gatewaySource || 'local-mvc',
                gatewayInstanceId: INSTANCE_ID,
                ...(res.locals.gatewayServiceTarget ? { routedTarget: res.locals.gatewayServiceTarget } : {}),
            },
        });
    };
    next();
}
function protectedWriteGuard(req, res, next) {
    if (!env_1.config.gatewayAuthToken) {
        next();
        return;
    }
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (token !== env_1.config.gatewayAuthToken) {
        res.locals.sendGatewayError('Unauthorized gateway write request', 401);
        return;
    }
    next();
}
