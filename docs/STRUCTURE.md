# Repository Structure

```text
roxel-eye-nodejs/
├── api/
│   └── index.ts                       # Vercel serverless entry point
├── docs/
│   ├── ARCHITECTURE.md                # Unified MVC, Gateway, E2EE & Device Auth architecture
│   ├── API.md                         # /api/v1/* & /api/v1/system/* Gateway contracts
│   ├── STRUCTURE.md                   # Directory map and module responsibilities
│   └── WORKSPACE.md                   # Local setup, .env, safe db:push, seed & deployment
├── prisma/
│   ├── schema.prisma                  # Non-destructive MySQL schema with @default(...) & nullable @db.Text
│   ├── seed.ts                        # Idempotent seeder encrypting all fields via AES-256-GCM
│   └── backfill-encrypt.ts            # Idempotent backfill encrypting legacy plaintext rows & redacting placeholders
├── public/
│   ├── css/                           # Tailwind v4 input.css & compiled main.css
│   ├── images/                        # Hero plates & destination photography
│   └── js/                            # Vanilla JS interactions (hero-clock, theme, tailor-made, etc.)
├── src/
│   ├── config/
│   │   ├── env.ts                     # Typed environment config & upstream URLs
│   │   └── prisma.ts                  # Global PrismaClient singleton & MySQL health check
│   ├── controllers/
│   │   ├── system/
│   │   │   ├── systemApi.controller.ts   # /api/v1/system/* Gateway handlers
│   │   │   └── systemPage.controller.ts  # /system/* SSR page controllers
│   │   └── *.controller.ts            # Public website & API controllers
│   ├── gateway/
│   │   ├── index.ts                   # /api/v1 router
│   │   ├── middleware.ts              # Request ID, envelope helpers, Bearer guard
│   │   ├── proxy.ts                   # Upstream reverse-proxy & fault isolation
│   │   └── registry.ts                # Service registry & snapshot for /gateway-lab
│   ├── middleware/
│   │   └── deviceGuard.ts             # SSR & API zero-trust device verification + no-store headers
│   ├── models/                        # Public domain models
│   ├── routes/
│   │   ├── system.routes.ts           # /system SSR routes
│   │   └── web.routes.ts              # Public SSR routes
│   ├── security/
│   │   ├── crypto.service.ts          # AES-256-GCM, HMAC-SHA256 blind index, SHA-256 token hash
│   │   └── time.ts                    # Asia/Colombo (UTC+05:30) formatting helpers
│   ├── services/
│   │   └── system/
│   │       ├── audit.service.ts       # Immutable security audit logging
│   │       ├── deviceAuth.service.ts  # Device registration, approval, revocation, auto-login
│   │       └── vault.service.ts       # EncryptedClientRecord CRUD & blind-index search
│   ├── views/
│   │   ├── pages/                     # Public EJS pages
│   │   ├── partials/                  # Shared head, navbar, footer
│   │   └── system/                    # /system SSR views (dashboard, records, devices, audit, access, pending, revoked)
│   ├── app.ts                         # Express app wiring (Helmet, cookies, Gateway, /system, Web)
│   └── server.ts                      # Local HTTP server entry point
├── .env.example
├── package.json
├── tsconfig.json
└── vercel.json
```
