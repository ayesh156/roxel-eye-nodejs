# Architecture — Serendia Journeys & `/system` Portal

## 1. Unified Node.js MVC + SSR Architecture
Serendia Journeys runs as a single, cohesive **Node.js + Express + TypeScript + EJS** application:
- **Public Website (`/`, `/destinations`, `/tours`, `/experiences`, `/tailor-made`, `/journal`, `/contact`)**: Server-rendered editorial pages with GSAP/Lenis interactions and a 24-hour `Asia/Colombo` hero clock.
- **Internal Operations Portal (`/system/*`)**: Server-side rendered (SSR) inside the same Express + EJS MVC stack—no separate SPA or React/Next.js frontend. All decrypted operational data is rendered on the server only after device verification and delivered with `Cache-Control: no-store`.

## 2. Level-3 API Gateway ("Single Front Door")
All JSON API traffic enters through `/api/v1/*` (`src/gateway/index.ts`):
- **Standardized Envelope**: Every response includes `{ success, data, error, meta: { requestId, gatewayLatencyMs, source, gatewayInstanceId } }` with `x-request-id` propagation.
- **URL-Agnostic Upstream Switching**: Each service (`destinations`, `tours`, `system-auth`, `system-devices`, `system-records`, `system-audit`, etc.) defaults to local MVC execution and can be transparently routed to an external microservice by setting `UPSTREAM_<SERVICE>_URL` in `.env`—with zero changes to EJS views or client scripts.
- **Fault Isolation**: Upstream failures or simulated outages (`x-gw-sim-down`) are isolated per service with `503` responses without affecting sibling routes.

## 3. Field-Level Encryption & Blind Indexing (`src/security/crypto.service.ts`)
- **AES-256-GCM Authenticated Encryption**: All sensitive client fields (`referenceCodeEnc`, `clientNameEnc`, `emailEnc`, `phoneEnc`, `passportOrIdEnc`, `itineraryNotesEnc`, `destinationSummaryEnc`, `totalAmountUsdEnc`, `advancePaidUsdEnc`, `statusEnc`, `fullNameEnc`), device IPs (`lastIpEnc`), and audit metadata (`ipAddressEnc`, `metadataJsonEnc`) are encrypted before MySQL persistence using a fresh random **12-byte IV** and **16-byte auth tag** per operation. Legacy plaintext columns store only neutral redacted placeholders (`[ENCRYPTED]`, `0`, `ENCRYPTED`, `opaque:<id>`, `{}`).
- **Versioned Envelope Format**: `enc:v1:<iv_base64>:<authTag_base64>:<ciphertext_base64>`, enabling clean future key rotation.
- **HMAC-SHA256 Blind Indexing**: One-way deterministic normalized `HMAC-SHA256` digests (`emailHash`, `phoneHash`, `referenceCodeHash`, `statusHash`) keyed by `SYSTEM_BLIND_INDEX_KEY` allow exact-match lookups and status filtering without decrypting whole tables.
- **MySQL Non-Destructive Schema Rule**: Short encrypted fields use `VARCHAR(255/512) @default("")` and longer payloads use nullable `@db.Text` so `npx prisma db push` never fails with MySQL Error 1101 or drops existing rows.
- **On-Demand SSR Decryption**: `VaultService` decrypts records only for authorized `/system` SSR renders and verified API requests, and `/system/records` provides a toggleable **Raw DB Ciphertext Preview** showing every `enc:v1:...` field alongside the decrypted SSR view.

## 4. Zero-Trust Device Permission & Bidirectional Lifecycle (`src/middleware/deviceGuard.ts`)
1. **Cryptographic Device Cookie**: Visitors receive a signed, `HttpOnly`, `SameSite=Lax`, `Secure` (in production) `serendia_device_id` cookie. Only its **SHA-256 hash** (`tokenHash`) is stored in MySQL (`AuthorizedDevice`).
2. **Unrecognized Device Gate (`/system/access`)**: New devices must identify themselves (device label + operator email) and enter a `PENDING` queue with a human-readable code (`DEV-XXXX`), unless bootstrapping the first real admin device with `SYSTEM_BOOTSTRAP_KEY`.
3. **Pending Poll (`/system/pending`)**: Pending devices poll `/api/v1/system/devices/status` and auto-enter `/system` immediately upon admin approval.
4. **Seamless Auto-Login**: Returning `APPROVED` devices (with `revokedAt === null`) are automatically authenticated by `requireApprovedDeviceSSR`, updating `lastSeenAt` in `Asia/Colombo` and logging `DEVICE_AUTO_LOGIN`.
5. **Bidirectional State Transitions & Self-Lockout Guard**: Admins can approve (`PENDING/REVOKED/REJECTED -> APPROVED`), pause back to pending (`APPROVED/REVOKED/REJECTED -> PENDING`), revoke (`APPROVED/PENDING -> REVOKED`), or reject (`PENDING -> REJECTED`). The currently logged-in admin cannot revoke or pause `THIS DEVICE` if it is the last remaining `APPROVED` `SUPER_ADMIN` device (`409 Conflict`).

## 5. Timezone Standard
All `/system` timestamps, device `lastSeenAt` fields, and `SystemAuditLog` entries are formatted in **`Asia/Colombo` (UTC+05:30)** via `src/security/time.ts`.
