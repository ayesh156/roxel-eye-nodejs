"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dispatchService = dispatchService;
const env_1 = require("../config/env");
function parseSimDown(headerVal) {
    if (!headerVal)
        return new Set();
    const raw = Array.isArray(headerVal) ? headerVal.join(',') : headerVal;
    return new Set(raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean));
}
function parseSimRemap(headerVal, service) {
    if (!headerVal)
        return undefined;
    const raw = Array.isArray(headerVal) ? headerVal.join(',') : headerVal;
    for (const pair of raw.split(',')) {
        const [k, v] = pair.split('=').map((s) => s.trim());
        if (k === service && v)
            return v;
    }
    return undefined;
}
function dispatchService(service, localHandler) {
    return async (req, res, next) => {
        try {
            // Stateless latency simulation (Vercel-safe)
            const simLatencyHeader = req.headers['x-gw-sim-latency'];
            if (typeof simLatencyHeader === 'string') {
                const ms = Math.min(3000, Math.max(0, Number(simLatencyHeader) || 0));
                if (ms > 0) {
                    await new Promise((resolve) => setTimeout(resolve, ms));
                }
            }
            // Stateless fault-isolation simulation (Vercel-safe)
            const downServices = parseSimDown(req.headers['x-gw-sim-down']);
            if (downServices.has(service)) {
                res.locals.sendGatewayError(`Service "${service}" is temporarily unavailable (fault-isolated by API Gateway)`, 503);
                return;
            }
            // Stateless route-remapping simulation (Vercel-safe)
            const remappedTarget = parseSimRemap(req.headers['x-gw-sim-remap'], service);
            if (remappedTarget) {
                res.locals.gatewayServiceTarget = remappedTarget;
            }
            // Optional upstream microservice reverse-proxy
            const upstreamBase = service === 'health'
                ? undefined
                : env_1.config.upstreams[service];
            if (upstreamBase) {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), env_1.config.upstreamTimeoutMs);
                try {
                    const forwardPath = req.originalUrl.replace(/^\/api\/v1\/[^/]+/, '');
                    const targetUrl = `${upstreamBase.replace(/\/$/, '')}${forwardPath}`;
                    const upstreamRes = await fetch(targetUrl, {
                        method: req.method,
                        headers: {
                            'content-type': 'application/json',
                            'x-request-id': String(res.locals.requestId || ''),
                        },
                        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : JSON.stringify(req.body),
                        signal: controller.signal,
                    });
                    clearTimeout(timer);
                    if (!upstreamRes.ok) {
                        res.locals.gatewaySource = 'upstream';
                        res.locals.sendGatewayError(`Upstream "${service}" responded with ${upstreamRes.status}`, 503);
                        return;
                    }
                    const payload = await upstreamRes.json();
                    res.locals.gatewaySource = 'upstream';
                    res.locals.sendGateway(payload, upstreamRes.status);
                    return;
                }
                catch {
                    clearTimeout(timer);
                    res.locals.gatewaySource = 'upstream';
                    res.locals.sendGatewayError(`Upstream "${service}" failed or timed out (fault-isolated)`, 503);
                    return;
                }
            }
            // Local MVC controller execution
            res.locals.gatewaySource = 'local-mvc';
            await Promise.resolve(localHandler(req, res, next));
        }
        catch {
            res.locals.sendGatewayError(`Unhandled error inside "${service}" service (isolated)`, 503);
        }
    };
}
