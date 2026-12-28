"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
exports.isDatabaseConfigured = isDatabaseConfigured;
exports.checkDatabaseHealth = checkDatabaseHealth;
const client_1 = require("@prisma/client");
const env_1 = require("./env");
// Reuse a single PrismaClient instance across hot-reloads in dev and warm serverless invocations.
const globalForPrisma = globalThis;
exports.prisma = globalForPrisma.__serendiaPrisma ??
    new client_1.PrismaClient({
        log: env_1.config.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
    });
if (env_1.config.nodeEnv !== 'production') {
    globalForPrisma.__serendiaPrisma = exports.prisma;
}
function isDatabaseConfigured() {
    return Boolean(env_1.config.databaseUrl && env_1.config.databaseUrl.trim().length > 0);
}
async function checkDatabaseHealth() {
    if (!isDatabaseConfigured()) {
        return {
            configured: false,
            connected: false,
            error: 'DATABASE_URL is not configured in .env',
        };
    }
    const start = Date.now();
    try {
        await exports.prisma.$queryRaw `SELECT 1`;
        return {
            configured: true,
            connected: true,
            latencyMs: Date.now() - start,
        };
    }
    catch (err) {
        return {
            configured: true,
            connected: false,
            error: err instanceof Error ? err.message : 'Unable to reach MySQL server',
        };
    }
}
