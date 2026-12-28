# Serendia Journeys — Node.js Express + EJS MVC

Luxury private Sri Lanka travel application built with a strict **Node.js + Express + TypeScript + EJS MVC** architecture, paired with a **Level-3 API Gateway** (`/api/v1/*`) and **zero-server Vercel deployment** (`api/index.ts` + `vercel.json`).

## Architecture Overview

- **Models (`src/models/`)**: Domain data & pricing math (`destination`, `tour`, `experience`, `tailorMade`, `booking`, `journal`, `contact`).
- **Views (`src/views/`)**: Server-rendered EJS templates (`partials/` + `pages/`) with Tailwind CSS (`public/css/main.css`), Dark/Light dual theme (`public/js/theme.js`), GSAP ScrollTrigger & Lenis (`public/js/animations.js`, `public/js/smooth-scroll.js`).
- **Controllers (`src/controllers/`)**: Thin controllers connecting Models to EJS Views (`page.controller.ts`) and API JSON responses.
- **Level-3 API Gateway (`src/gateway/`)**:
  - `registry.ts`: Maps `/api/v1/*` to local MVC controllers or optional `UPSTREAM_*_URL` microservices.
  - `middleware.ts`: Injects `x-request-id`, latency timing, optional auth guard, and standardized JSON envelope `{ success, data, error, meta }`.
  - `proxy.ts`: Reverse-proxy with timeout, 503 fault isolation, and stateless Vercel-safe simulation headers (`x-gw-sim-down`, `x-gw-sim-remap`, `x-gw-sim-latency`).

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` (and `http://localhost:3000/gateway-lab` when `ENABLE_GATEWAY_LAB=true`).

## Production Build

```bash
npm run build
npm start
```

## Zero-Server Vercel Deployment

`vercel.json` routes dynamic requests to `api/index.ts` (which exports the Express `app`) while bundling `src/views/**` via `includeFiles` and serving `/css/*`, `/js/*`, and `/images/*` directly from Vercel's CDN.

## Swapping a Mock Model for a Real DB or Microservice

1. **Real Database (e.g., Prisma / PostgreSQL / MySQL)**: Replace the repository methods inside `src/models/*.model.ts` while keeping the same return shapes—no EJS Views or client JS need to change.
2. **External Microservice**: Set `UPSTREAM_TOURS_URL=https://your-service.example.com` (or any `UPSTREAM_*_URL` in `.env`)—the API Gateway automatically reverse-proxies `/api/v1/tours/*` with timeout and fault isolation without any frontend changes.
