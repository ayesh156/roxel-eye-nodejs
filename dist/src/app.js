"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const ejs_1 = __importDefault(require("ejs"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const env_1 = require("./config/env");
const web_routes_1 = __importDefault(require("./routes/web.routes"));
const system_routes_1 = __importDefault(require("./routes/system.routes"));
const gateway_1 = __importDefault(require("./gateway"));
const app = (0, express_1.default)();
// Trust the first reverse proxy (Vercel / Nginx) so req.ip and Secure cookies behave accurately
app.set('trust proxy', 1);
// Explicitly register EJS engine so Vercel's nft bundler includes ejs & templates
app.engine('ejs', ejs_1.default.renderFile);
app.set('view engine', 'ejs');
app.set('views', path_1.default.join(process.cwd(), 'src', 'views'));
// Security headers (CSP disabled here so Google Fonts & anti-FOUC theme bootstrap remain intact)
app.use((0, helmet_1.default)({ contentSecurityPolicy: false }));
app.use((0, cookie_parser_1.default)(env_1.config.system.cookieSecret || undefined));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Static assets (served by Express locally and Vercel CDN in production)
app.use(express_1.default.static(path_1.default.join(process.cwd(), 'public')));
// Level-3 API Gateway ("Single Front Door")
app.use('/api/v1', gateway_1.default);
// Protected Internal Operations Portal (/system) — Device-Permission + AES-256-GCM SSR
app.use('/system', system_routes_1.default);
// Public MVC Server-Rendered Views
app.use('/', web_routes_1.default);
// 404 Page Handler
app.use((_req, res) => {
    res.status(404).render('pages/error', {
        title: 'Page Not Found — Serendia Journeys',
        description: 'The page you requested could not be found.',
        activePath: '',
        enableGatewayLab: env_1.config.enableGatewayLab,
        statusCode: 404,
        message: 'The page you are looking for has drifted off the map.',
    });
});
// Global Error Handler
app.use((err, _req, res, _next) => {
    console.error('[Serendia Error]', err);
    res.status(500).render('pages/error', {
        title: 'Server Error — Serendia Journeys',
        description: 'An unexpected error occurred.',
        activePath: '',
        enableGatewayLab: env_1.config.enableGatewayLab,
        statusCode: 500,
        message: 'An unexpected error occurred on our desk. Please try again shortly.',
    });
});
exports.default = app;
