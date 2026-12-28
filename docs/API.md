# API Reference — Level-3 Gateway (`/api/v1/*`)

Every `/api/v1/*` endpoint returns the standardized Gateway envelope:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "requestId": "req-1a2b3c4d",
    "gatewayLatencyMs": 4,
    "source": "local-mvc",
    "gatewayInstanceId": "gw-replica-a1b2"
  }
}
```

## Public Endpoints
- `GET /api/v1/destinations` & `GET /api/v1/destinations/:slug`
- `GET /api/v1/tours` & `GET /api/v1/tours/:slug`
- `GET /api/v1/experiences` & `GET /api/v1/experiences/:slug`
- `GET /api/v1/tailor-made/options` & `POST /api/v1/tailor-made/estimate`
- `POST /api/v1/bookings` & `POST /api/v1/bookings/inquiry` (supports optional `Authorization: Bearer <GATEWAY_AUTH_TOKEN>`)
- `GET /api/v1/journal` & `GET /api/v1/journal/:slug`
- `POST /api/v1/contact`
- `GET /api/v1/health`

## Protected `/system` Gateway Services (`/api/v1/system/*`)

### Device Registration & Status
- `POST /api/v1/system/auth/request` (`system-auth`)
  - Body (Zod): `{ deviceName: string, email: string, fullName?: string, bootstrapKey?: string }`
  - Issues `serendia_device_id` `HttpOnly` cookie if absent; returns `202` (`PENDING`) or `200` (`APPROVED` via one-time bootstrap).
- `GET /api/v1/system/devices/status` (`system-devices`)
  - Returns `{ status, approvalCode, deviceName }` for the caller's device cookie only.

### Device Management (Requires Approved Device Cookie)
- `GET /api/v1/system/devices` — List all registered devices (`PENDING`, `APPROVED`, `REJECTED`, `REVOKED`).
- `PATCH /api/v1/system/devices/:id/status` — Unified bidirectional transition (`{ status: 'APPROVED' | 'PENDING' | 'REVOKED' | 'REJECTED' }`). Enforces self-lockout guard (`409` if last `SUPER_ADMIN` device).
- `POST /api/v1/system/devices/:id/approve` & `POST /api/v1/system/devices/:id/restore` — Approve a pending device or re-approve a revoked/rejected device.
- `POST /api/v1/system/devices/:id/pending` — Move an approved, revoked, or rejected device back to `PENDING`.
- `POST /api/v1/system/devices/:id/reject` — Reject a pending device.
- `POST /api/v1/system/devices/:id/revoke` — Immediately revoke an approved or pending device.

### Encrypted Client Vault (Requires Approved Device Cookie)
- `GET /api/v1/system/records?q=...&status=...` (`system-records`)
  - Queries by `HMAC-SHA256` blind indexes (`referenceCodeHash`, `emailHash`, `phoneHash`, `statusHash`), returning on-demand decrypted DTOs plus `rawCiphertext` previews for all encrypted fields.
- `POST /api/v1/system/records` (`system-records`)
  - Body (Zod): `{ clientName, email, phone, passportOrId?, itineraryNotes?, destinationSummary, totalAmountUsd, advancePaidUsd, status? }`
  - Encrypts all PII fields with AES-256-GCM (`enc:v1:...`) before persisting to MySQL.

### Security Audit Trail (Requires Approved Device Cookie)
- `GET /api/v1/system/audit?limit=50` (`system-audit`) — Returns chronological `Asia/Colombo` audit entries.

## Error Codes
- `401`: Unrecognized device cookie on protected `/api/v1/system/*` endpoint.
- `403`: Device is `PENDING`, `REJECTED`, or `REVOKED`.
- `422`: Zod request payload validation failure.
- `503`: Database unconfigured/unreachable or service fault-isolated by API Gateway.
