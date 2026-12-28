"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const registry_1 = require("../gateway/registry");
exports.HealthController = {
    status(_req, res) {
        const services = (0, registry_1.getGatewayRegistrySnapshot)();
        res.locals.sendGateway({
            status: 'operational',
            timestamp: new Date().toISOString(),
            timezone: 'Asia/Colombo',
            architecture: 'Level-3 API Gateway (Express MVC Serverless)',
            services,
        });
    },
};
