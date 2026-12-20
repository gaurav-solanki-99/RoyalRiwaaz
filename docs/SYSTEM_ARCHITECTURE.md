# System & Application Architecture — Wedding Invitation Maker Platform

## 1. Complete System Architecture

The platform follows a **modular-monolith backend + dual Next.js frontend** architecture deployed behind HTTPS reverse proxies/CDNs. All three applications share clear API contracts, strict role-based security boundaries, and centralized persistence in PostgreSQL and AWS S3.

### 1.1 High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Cust["Customer Browser / Mobile\n(English & Hindi)"]
        Guest["Wedding Guests\n(Public Hosted Invites)"]
        Adm["Admin / Designer Browser"]
    end

    subgraph Edge["CDN & Edge Layer"]
        CF["CloudFront CDN\n(Public Thumbnails & Published Assets)"]
        WAF["TLS / Rate Limiting / WAF"]
    end

    subgraph Apps["Application Layer"]
        FE["Customer Frontend\nNext.js (App Router, TS, Tailwind)\n/templates, /orders, /i/{slug}"]
        AP["Admin Panel\nNext.js (App Router, TS, Tailwind)\n/admin/*"]
        API["Backend API\nNestJS (Node.js, TypeScript)\nREST API + Webhooks"]
    end

    subgraph Data["Data & External Services"]
        PG[("PostgreSQL\n(Prisma ORM)\nUsers, Templates, Orders, Payments")]
        S3[("AWS S3\n- public/ (template samples)\n- uploads/ (customer raw media)\n- previews/ (watermarked)\n- finals/ (unlocked lifetime)")]
        RZP["Razorpay Payment Gateway\n(Checkout + HMAC Webhooks)"]
        MAIL["Email / Notification Service\n(SES / Resend / SMTP)"]
    end

    Cust --> WAF --> FE
    Guest --> WAF --> FE
    Adm --> WAF --> AP

    FE <-->|"HTTPS JSON / JWT"| API
    AP <-->|"HTTPS JSON / Admin JWT"| API

    FE -->|"Direct Presigned PUT/GET"| S3
    AP -->|"Direct Presigned PUT/GET"| S3
    Guest -->|"Public Media"| CF --> S3

    API <-->|"Prisma Client"| PG
    API -->|"Generate Presigned URLs"| S3
    API <-->|"Create Order / Verify"| RZP
    RZP -->|"Signed Webhook Events"| API
    API -->|"Order & Payment Alerts"| MAIL
```

### 1.2 Architectural Principles

- **Separation of Concerns**:
  - `frontend/` handles customer acquisition, template browsing, dynamic form rendering, payment checkout, and public wedding invitation hosting.
  - `admin-panel/` is isolated on a separate subdomain (e.g., `admin.domain.com`) with strict admin-only authentication and zero public catalog coupling.
  - `backend/` owns all business rules, state machine validation, pricing calculation, S3 signed URL issuance, and Razorpay verification.
- **Zero Trust Media Access**:
  - Customer uploads, watermarked previews, and paid final files reside in **private S3 prefixes**.
  - The browser never receives AWS credentials; it only receives short-lived, scoped presigned URLs from NestJS after authorization checks.
- **Direct-to-S3 Binary Transfers**:
  - Large wedding photos, background audio, and HD/4K preview/final videos bypass the NestJS process entirely via S3 Presigned URLs.

---

## 2. Monorepo Folder Structure

The repository uses **pnpm workspaces** with isolated applications under `apps/` and shared packages under `packages/`:

```text
WeddingInvitationPlatform/
│
├── apps/
│   ├── frontend/                     # Customer Website (Next.js App Router, TS, Tailwind)
│   │   ├── src/
│   │   │   ├── app/                  # Routes: (public), (auth), (dashboard), i/[slug]
│   │   │   ├── components/           # common/, layout/, ui/
│   │   │   ├── features/             # Domain features (home, catalog, order-builder, preview, checkout)
│   │   │   ├── hooks/                # Shared React hooks
│   │   │   ├── services/             # Typed API service functions
│   │   │   ├── lib/                  # API client, env, S3 uploader, i18n utils
│   │   │   ├── types/                # Frontend types
│   │   │   └── styles/               # Global Tailwind & CSS variables
│   │   └── package.json
│   │
│   ├── admin-panel/                  # Admin Dashboard (Next.js App Router, TS, Tailwind)
│   │   ├── src/
│   │   │   ├── app/                  # Admin routes
│   │   │   ├── components/           # Shared Admin UI primitives
│   │   │   ├── features/             # dashboard, template-builder, order-workbench, support
│   │   │   ├── layouts/              # AdminShell (Sidebar, Header, Responsive Nav)
│   │   │   ├── hooks/                # Admin hooks
│   │   │   ├── services/             # Typed Admin API services
│   │   │   └── lib/                  # Admin API client & env
│   │   └── package.json
│   │
│   └── backend/                      # NestJS Backend API (Node.js, TypeScript)
│       ├── src/
│       │   ├── auth/                 # Register, login, JWT/refresh rotation, password reset
│       │   ├── users/                # Customer profile & account operations
│       │   ├── admins/               # Admin dashboard analytics & customer ops
│       │   ├── templates/            # Templates, pages, dynamic sections & pricing
│       │   ├── categories/           # Template categories CRUD
│       │   ├── media/                # AWS S3 presigned URLs & media validation
│       │   ├── orders/               # Order submission, 9-status state machine, 2-revision workflow
│       │   ├── invitations/          # Deliverables (preview/final) & public /i/{slug} resolver
│       │   ├── payments/             # Razorpay order creation, HMAC verification, webhooks & ledger
│       │   ├── notifications/        # Email / in-app transactional alerts
│       │   ├── support/              # Customer support tickets & threaded replies
│       │   ├── common/               # Filters, interceptors, guards, health endpoint
│       │   ├── config/               # Typed env config & validation
│       │   └── main.ts               # /api/v1 prefix, CORS, ValidationPipe
│       ├── prisma/                   # schema.prisma & versioned migrations
│       └── package.json
│
├── packages/
│   ├── shared-types/                 # Shared domain enums, API envelopes & DTO types
│   ├── shared-utils/                 # INR formatting, status labels/transitions, slug utils
│   └── ui/                           # Brand design tokens & reusable React primitives
│
├── database/                         # Seed data & PostgreSQL/Prisma documentation
│   ├── seed/
│   └── README.md
│
├── docs/                             # Requirements, architecture, DB, API, flows & roadmap
├── assets/                           # Design references, brand logos, sample media
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierrc
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

---

## 3. Frontend Architecture (`frontend/`)

### 3.1 Rendering Strategy (Next.js App Router)

| Route Group | Rendering Mode | Purpose |
| :--- | :--- | :--- |
| `/` & `/templates` | **SSR / ISR** | SEO-friendly landing page and filterable template catalog (`WEB`, `VIDEO`, `PDF`, `animated`, `category`, `language`). |
| `/templates/[slug]` | **SSR** | Detailed template page with interactive preview, included pages/sections overview, and pricing. |
| `/orders/new/[templateId]` | **CSR (Authenticated)** | Multi-step dynamic wedding information form + S3 photo/media uploader. |
| `/orders/[id]` | **CSR (Authenticated)** | Order tracking timeline (9 statuses), blurred/watermarked preview viewer, revision request drawer (max 2), and Razorpay payment trigger. |
| `/i/[slug]` | **SSR (`generateMetadata`)** | **Lifetime Hosted Web Invitation**. Server-renders WhatsApp/OpenGraph meta tags (couple photo, wedding title) and renders the unlocked invitation page (or 404/locked notice if unpaid). |

### 3.2 Key Frontend Subsystems

1. **Bilingual i18n Engine (English & Hindi)**:
   - Uses `next-intl` (or lightweight dictionary context + cookie/URL locale) with `messages/en.json` and `messages/hi.json`.
   - Dynamic template fields carry both `labelEn` / `labelHi` and `placeholderEn` / `placeholderHi` so forms adapt cleanly to the user's selected UI language.
   - Loads Google/local Devanagari fonts (`Noto Sans Devanagari`, `Noto Serif Devanagari`) alongside Latin display/body fonts.
2. **Dynamic Form Renderer (`features/order-builder/`)**:
   - Consumes the template's `pages -> sections -> fields` JSON schema from the backend.
   - Dynamically constructs a `zod` validation schema at runtime and binds to `react-hook-form`.
   - Supports field types: `text`, `textarea`, `date`, `time`, `select`, `url` (Google Maps), `image`, `multi_image`, `audio`, and `repeatable_group` (e.g., adding 1–6 wedding events like Haldi, Mehendi, Sangeet, Baraat, Reception).
3. **Direct S3 Media Uploader**:
   - Validates MIME types (`image/jpeg`, `image/png`, `image/webp`, `audio/mpeg`, `video/mp4`) and max file sizes client-side.
   - Calls `POST /api/v1/media/presign`, streams file directly to S3 via `PUT` with progress bar, then registers the uploaded S3 key against the draft/order.
4. **Protected Preview Viewer**:
   - Renders only the admin-uploaded **watermarked/blurred** preview asset returned by `GET /api/v1/orders/:id/preview` (time-limited signed URL).
   - Disables right-click context menu and download button on preview elements (as UX friction; true security is enforced server-side because only watermarked files exist in `previews/`).
5. **Razorpay Checkout Integration**:
   - Loads `https://checkout.razorpay.com/v1/checkout.js` lazily when customer clicks **Pay & Unlock**.
   - Receives `razorpayOrderId`, `amount`, and `keyId` from backend, opens Razorpay modal, and sends payment signature to `POST /api/v1/payments/razorpay/verify`, polling/refreshing order status until `Completed`.

---

## 4. Admin Panel Architecture (`admin-panel/`)

The Admin Panel is a dedicated Next.js application tailored for operational efficiency and manual invitation production.

### 4.1 Core Admin Modules

1. **Dashboard Overview**:
   - Real-time counts by order status (`Submitted`, `In Review`, `Building`, `Ready for Review`, `Changes Requested`, `Payment Pending`, `Completed`, `On Hold`, `Cancelled`).
   - Revenue summary (Razorpay captured totals) and open support tickets queue.
2. **Template & Dynamic Schema Builder**:
   - **Template Metadata & Pricing**: Set format (`WEB`/`VIDEO`/`PDF`), `isAnimated`, EN/HI titles, sample preview media, and INR pricing.
   - **Page & Section Configurator**: Drag/reorder template pages (`Cover`, `Couple`, `Events`, `Gallery`, `Venue`), add sections, and configure dynamic input fields (`key`, `type`, `required`, `maxItems`, `labelEn`, `labelHi`).
3. **Order Workbench (Manual Invitation Creation Hub)**:
   - Split-screen layout:
     - **Left Pane**: Structured view of customer wedding details (copy-to-clipboard buttons for Hindi/English text) + thumbnail grid with one-click high-res S3 download links for customer photos/audio.
     - **Right Pane**:
       - Status Transition Control (shows only valid next statuses from current state + note box).
       - Revision History Panel (displays Revision #1 / #2 feedback from customer).
       - **Deliverable Uploader**:
         - Upload **Watermarked/Blurred Preview** (`VIDEO`, `PDF`, or `WEB` preview config/screenshots) → automatically enables transition to `Ready for Review`.
         - Upload **Final Unwatermarked Deliverable** (`VIDEO`, `PDF`, or `WEB` final bundle/JSON config + custom invitation slug) → stored privately in `finals/` and unlocked automatically once payment is `Completed`.
4. **Payment & Support Consoles**:
   - **Payments Table**: Inspect Razorpay order IDs, payment IDs, timestamps, statuses, and webhook payloads.
   - **Support Desk**: Threaded conversation UI with customers, linked directly to the customer's order ID.

---

## 5. Backend Architecture (`backend/`)

The backend is a **NestJS Modular Monolith** structured around clean domain modules and strict layering:

```text
HTTP Request
   │
   ▼
[Global Middleware: Helmet, CORS, Rate Limiter]
   │
   ▼
[Guards: JwtAuthGuard -> RolesGuard]
   │
   ▼
[ValidationPipe (class-validator DTOs)]
   │
   ▼
[Controller] ──► [Domain Service] ──► [Prisma Repository / State Machine] ──► PostgreSQL
                       │
                       ├──► [AWS S3 Service] (Presigned PUT/GET)
                       ├──► [Razorpay Service] (Orders + HMAC Verify)
                       └──► [Notification Service] (Email/Events)
```

### 5.1 Key Backend Architectural Components

- **Order State Machine Service**:
  - Centralizes allowed transitions between all 9 statuses (`Submitted`, `In Review`, `Building`, `Ready for Review`, `Changes Requested`, `Payment Pending`, `Completed`, `On Hold`, `Cancelled`).
  - Enforces invariants:
    - Cannot transition to `Ready for Review` unless at least one preview deliverable exists.
    - Customer cannot transition to `Changes Requested` if `revision_count >= 2`.
    - Cannot transition to `Completed` unless payment is verified `CAPTURED` (or explicitly reconciled) and final deliverable exists.
  - Every transition writes an immutable record to `order_status_history`.
- **Snapshot Strategy**:
  - On order submission, backend snapshots `template_price_inr` and `form_schema_snapshot` onto the `orders` row, guaranteeing pricing and form consistency even if the admin later modifies the template.
- **Idempotent Webhook Handler**:
  - Razorpay webhook endpoint (`/api/v1/webhooks/razorpay`) uses raw body buffer verification (`X-Razorpay-Signature` HMAC-SHA256) and processes `payment.captured` / `payment.failed` inside a PostgreSQL transaction.

---

## 6. User Flow & Admin Flow References

High-level diagrams are summarized below; detailed step-by-step flowcharts and payment sequence diagrams live in [USER_FLOW.md](file:///c:/Users/HP/Desktop/WeddingInvitationPlatform/docs/USER_FLOW.md) and [ADMIN_FLOW.md](file:///c:/Users/HP/Desktop/WeddingInvitationPlatform/docs/ADMIN_FLOW.md). For ADRs, error handling, and security/scalability trade-offs, see [TECHNICAL_DECISIONS.md](file:///c:/Users/HP/Desktop/WeddingInvitationPlatform/docs/TECHNICAL_DECISIONS.md).

```mermaid
flowchart TD
    A([Visit Website]) --> B[Browse & Filter Templates\nWeb / Video / PDF | Animated | EN/HI]
    B --> C[Preview Sample Template & Price]
    C --> D{Logged In?}
    D -- No --> E[Register / Login]
    E --> F
    D -- Yes --> F[Fill Dynamic Wedding Form\nEN/HI + Upload Photos/Media to S3]
    F --> G[Submit Order\nStatus: Submitted]
    G --> H[Track Order Status\nIn Review -> Building]
    H --> I[Admin Uploads Preview\nStatus: Ready for Review]
    I --> J[Customer Views Blurred /\nWatermarked Preview]
    J --> K{Approve Preview?}
    K -- "No (Revisions < 2)" --> L[Submit Revision Feedback\nStatus: Changes Requested\nrevision_count++]
    L --> H
    K -- "No (Revisions == 2)" --> M[Limit Reached: Approve,\nContact Support, or Cancel]
    K -- "Yes" --> N[Proceed to Payment\nStatus: Payment Pending]
    N --> O[Pay via Razorpay Checkout]
    O --> P{Payment Verified?}
    P -- Failed --> N
    P -- Captured --> Q[Order Unlocked!\nStatus: Completed]
    Q --> R{Template Format}
    R -- "WEB" --> S[Lifetime Hosted Page\ndomain.com/i/couple-slug]
    R -- "VIDEO / PDF" --> T[Lifetime High-Res\nUnwatermarked Download]
```

---

## 7. Admin Flow Diagram (Operations & Manual Creation)

```mermaid
flowchart TD
    A([Admin Login]) --> B{Admin Task}

    B -->|Catalog Setup| C[Manage Categories & Pricing]
    C --> D[Create Template\nWeb / Video / PDF + Animated Flag]
    D --> E[Configure Template Pages\n& Dynamic Form Sections]

    B -->|Order Processing| F[Open Order Queue\nFilter: Submitted / Changes Requested]
    F --> G[Mark In Review\nInspect Wedding Form Data & Photos]
    G --> H{Data & Media Complete?}
    H -- Missing Info --> I[Move to On Hold\nMessage Customer]
    H -- Complete --> J[Move to Building\nDownload Customer Media from S3]
    J --> K[Manually Design Invitation\n& Upload Watermarked Preview]
    K --> L[Set Status: Ready for Review]
    L --> M{Customer Response}
    M -- Changes Requested --> F
    M -- Approved & Paid --> N[Upload / Verify Final\nUnwatermarked Deliverable]
    N --> O[System Marks Completed\n& Publishes Lifetime Access]

    B -->|Finance & Care| P[Monitor Razorpay Payments\n& Support Tickets]
```

---

## 8. Security & Deployment Topology

- **Environments**: `local` (Docker Compose for Postgres + LocalStack/S3 dev bucket), `staging`, and `production`.
- **Hosting Options**:
  - `frontend/` & `admin-panel/`: Vercel or AWS ECS / Docker containers behind CloudFront + ALB.
  - `backend/`: AWS ECS Fargate / Dockerized Node.js behind ALB with health checks at `/api/v1/health`.
  - `database/`: AWS RDS PostgreSQL (automated daily backups + point-in-time recovery for lifetime hosting durability).
  - `S3`: Bucket with Block Public Access enabled for private media (`uploads/`, `previews/`, `finals/`, `deliverables/`). All preview and final `VIDEO`/`PDF` files are accessed only via short-lived signed URLs (`30-900s`, default `300s`).
- **Required Storage Environment Variables (never commit real secrets)**:
  - `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (required for private S3 uploads & signed URLs; missing variables trigger explicit `STORAGE_NOT_CONFIGURED` errors cleanly).
  - Optional: `AWS_S3_ENDPOINT`, `AWS_S3_SIGNED_URL_TTL_SECONDS`, `STORAGE_PROVIDER` (`s3` default, or non-production `local`), `LOCAL_STORAGE_DIR`, `PUBLIC_API_BASE_URL`.
- **Razorpay & GST Environment Configuration (never commit secrets or expose `KEY_SECRET`/`WEBHOOK_SECRET` to Next.js)**:
  - `RAZORPAY_KEY_ID` (`rzp_test_...` for Test Mode or `rzp_live_...` for Live Mode — only public key ID is returned to customer Checkout SDK).
  - `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RAZORPAY_CURRENCY=INR`.
  - Configurable GST: `GST_ENABLED=false` (default), `GST_RATE_PERCENT=0` (or `18`), `GST_PRICING_MODE=EXCLUSIVE|INCLUSIVE`.
  - Raw request bodies (`rawBody: true` in `main.ts`) preserve byte-exact HMAC verification on `POST /api/v1/payments/webhook`.
- **CORS & Auth Hardening**:
  - Separate CORS allowlists for Customer Frontend origin and Admin Panel origin.
  - Refresh tokens stored hashed in PostgreSQL (`sessions` table) and transmitted only via `HttpOnly; Secure; SameSite=Lax` cookies.
