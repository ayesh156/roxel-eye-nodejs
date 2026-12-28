# Workspace & Operations Guide

## 1. Prerequisites
- Node.js 20+ and npm
- MySQL 8.0+ (local or managed cloud MySQL)

## 2. Environment Setup (`.env`)
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL`: MySQL connection string, e.g. `mysql://root:password@127.0.0.1:3306/serendia_system`
- `SYSTEM_ENCRYPTION_KEY`: 32-byte key (64 hex chars) for AES-256-GCM
- `SYSTEM_BLIND_INDEX_KEY`: 32-byte key (64 hex chars) for HMAC-SHA256 blind indexes
- `SYSTEM_BOOTSTRAP_KEY`: One-time secret used at `/system/access` to approve your first real admin device
- `SYSTEM_COOKIE_SECRET`: Secret for signing `HttpOnly` device cookies

Generate 32-byte hex keys using:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. Non-Destructive Database Setup (`db:push`, `db:encrypt-backfill` & `db:seed`)
All models in `prisma/schema.prisma` define explicit `@default(...)` values or nullable `@db.Text` columns so schema pushes never wipe existing data:
```bash
npm install
npm run db:generate
npm run db:push
npm run db:encrypt-backfill
npm run db:seed
```
`npm run db:encrypt-backfill` is 100% idempotent and safely encrypts any legacy plaintext fields into `*Enc` columns while redacting legacy columns to `[ENCRYPTED]` / `0`.

## 4. First-Device Bootstrap
1. Start the server: `npm run dev`
2. Open `http://localhost:3000/system` (you will be redirected to `/system/access`).
3. Enter your Device Label, Operator Email, and `SYSTEM_BOOTSTRAP_KEY`.
4. Your browser is immediately approved and receives an `HttpOnly` `serendia_device_id` cookie. Future visits to `/system` auto-login automatically.
5. Any other browser/device visiting `/system` will enter `PENDING` status with a `DEV-XXXX` code until you approve it in `/system/devices`.

## 5. Build & Verification
```bash
npm run build
npm run typecheck
```
