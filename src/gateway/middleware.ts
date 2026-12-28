import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { config } from '../config/env';

const INSTANCE_ID =
  process.env.VERCEL_REGION
    ? `gw-${process.env.VERCEL_REGION}-${crypto.randomBytes(2).toString('hex')}`
    : `gw-replica-${crypto.randomBytes(2).toString('hex')}`;

export function gatewayEnvelopeMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  const requestId =
    (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
    `req-${crypto.randomUUID().slice(0, 8)}`;

  res.setHeader('x-request-id', requestId);
  res.locals.requestId = requestId;
  res.locals.gatewaySource = 'local-mvc';
  res.locals.gatewayServiceTarget = undefined;

  res.locals.sendGateway = (data: unknown, statusCode = 200) => {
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

  res.locals.sendGatewayError = (error: string, statusCode = 400) => {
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

export function protectedWriteGuard(req: Request, res: Response, next: NextFunction): void {
  if (!config.gatewayAuthToken) {
    next();
    return;
  }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token !== config.gatewayAuthToken) {
    res.locals.sendGatewayError('Unauthorized gateway write request', 401);
    return;
  }
  next();
}
