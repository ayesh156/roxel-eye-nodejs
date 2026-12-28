import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import ejs from 'ejs';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/env';
import webRouter from './routes/web.routes';
import systemRouter from './routes/system.routes';
import gatewayRouter from './gateway';

const app = express();

// Trust the first reverse proxy (Vercel / Nginx) so req.ip and Secure cookies behave accurately
app.set('trust proxy', 1);

// Explicitly register EJS engine so Vercel's nft bundler includes ejs & templates
app.engine('ejs', ejs.renderFile);
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'src', 'views'));

// Security headers (CSP disabled here so Google Fonts & anti-FOUC theme bootstrap remain intact)
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cookieParser(config.system.cookieSecret || undefined));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets (served by Express locally and Vercel CDN in production)
app.use(express.static(path.join(process.cwd(), 'public')));

// Level-3 API Gateway ("Single Front Door")
app.use('/api/v1', gatewayRouter);

// Protected Internal Operations Portal (/system) — Device-Permission + AES-256-GCM SSR
app.use('/system', systemRouter);

// Public MVC Server-Rendered Views
app.use('/', webRouter);

// 404 Page Handler
app.use((_req: Request, res: Response) => {
  res.status(404).render('pages/error', {
    title: 'Page Not Found — Serendia Journeys',
    description: 'The page you requested could not be found.',
    activePath: '',
    enableGatewayLab: config.enableGatewayLab,
    statusCode: 404,
    message: 'The page you are looking for has drifted off the map.',
  });
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Serendia Error]', err);
  res.status(500).render('pages/error', {
    title: 'Server Error — Serendia Journeys',
    description: 'An unexpected error occurred.',
    activePath: '',
    enableGatewayLab: config.enableGatewayLab,
    statusCode: 500,
    message: 'An unexpected error occurred on our desk. Please try again shortly.',
  });
});

export default app;
