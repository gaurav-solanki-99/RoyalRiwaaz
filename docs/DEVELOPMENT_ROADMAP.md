# Development Roadmap — Wedding Invitation Maker Platform

## 1. Execution Strategy & Milestone Flow

The platform will be built incrementally across **7 structured phases (Phase 0 – Phase 6)**, ensuring database contracts, security boundaries, and core user journeys are validated early before layering operational and polish features.

```mermaid
flowchart LR
    P0["Phase 0\nSetup & Infra"] --> P1["Phase 1\nDB, Auth & Catalog API"]
    P1 --> P2["Phase 2\nCustomer Catalog & Dynamic Form"]
    P1 --> P3["Phase 3\nAdmin Panel & Order Workbench"]
    P2 --> P4["Phase 4\nPreviews, 2 Revisions & Razorpay"]
    P3 --> P4
    P4 --> P5["Phase 5\nHosted /i/slug, Hindi i18n & Support"]
    P5 --> P6["Phase 6\nSecurity, Load Testing & Launch"]
```

---

## 2. Detailed Phase Breakdown

### Phase 0: Project Setup, Tooling & Infrastructure (Week 1)
**Goal**: Establish a clean, reproducible monorepo workspace and cloud/local dependencies.

- **Tasks**:
  - Initialize workspace tooling (`package.json`, ESLint, Prettier, TypeScript strict configs, `.env.example` templates).
  - Set up local PostgreSQL 16 (documented in `database/README.md`) and `.gitignore` / root `README.md`.
  - Initialize `backend/` (NestJS), `frontend/` (Next.js + Tailwind), and `admin-panel/` (Next.js + Tailwind).
  - Provision AWS S3 bucket(s) with CORS rules for browser `PUT` uploads and private prefix policies (`uploads/`, `previews/`, `finals/`, `public/`).
  - Set up Razorpay Test Mode API keys & webhook secret.
- **Exit Criteria**:
  - All three apps boot locally and pass lint/typecheck.
  - Backend connects to PostgreSQL and generates an S3 presigned URL.

---

### Phase 1: Database Schema, Auth & Core Catalog APIs (Weeks 2–3)
**Goal**: Implement canonical data models, authentication, RBAC, and template management APIs.

- **Tasks**:
  - Implement `backend/prisma/schema.prisma` with all enums, tables, indexes, and initial migration.
  - Create idempotent seed scripts in `database/seed/` (`admin` user, initial EN/HI categories, sample Web/Video/PDF templates with pages & sections).
  - Build NestJS `auth/`, `users/`, and `admins/` modules (register, login, refresh token rotation, logout, password reset).
  - Build `templates/` (categories, templates, `template_pages` and `template_sections` CRUD) and `media/` (S3 presigned URLs).
  - Configure Swagger/OpenAPI docs and global exception/validation pipes.
- **Exit Criteria**:
  - Unit & integration tests pass for auth, RBAC guards, template filters (`WEB|VIDEO|PDF`, `isAnimated`, `language`), and S3 presigning.

---

### Phase 2: Customer Frontend — Catalog, Preview & Dynamic Order Submission (Weeks 4–5)
**Goal**: Enable customers to browse, filter, preview templates, fill dynamic wedding forms, upload media, and submit orders.

- **Tasks**:
  - Implement Customer Frontend layout, authentication pages, and bilingual (`EN` / `HI`) switcher foundation.
  - Build Template Catalog page with filters: Format (`Web Page`, `Video`, `PDF`), `Animated / Non-Animated`, Category, Language, and Price.
  - Build Template Detail & Sample Preview modal/page (sample video player, sample PDF viewer, interactive Web preview).
  - Build `DynamicFormRenderer` consuming template `pages -> sections -> fields_schema` with dynamic `zod` validation and `S3MediaUploader`.
  - Implement Backend `OrdersModule` (`POST /orders`, `GET /orders`, `GET /orders/:id`) with price & schema snapshotting.
  - Build Customer Orders Dashboard & 9-status Order Timeline view.
- **Exit Criteria**:
  - A customer can register, filter templates, fill a multi-step Hindi/English wedding form, upload photos directly to S3, and submit an order (`Submitted`).

---

### Phase 3: Admin Panel — Catalog Builder & Order Workbench (Weeks 6–7)
**Goal**: Empower admins to manage templates, customers, and manually craft & upload invitations.

- **Tasks**:
  - Build Admin Panel authentication and protected dashboard shell (`dashboard`, `customers`, `categories`, `templates`, `orders`, `payments`, `support`).
  - Build Category Manager and Template Manager (including template-wise pricing & animated toggle).
  - Build **Template Pages & Dynamic Sections Schema Editor** so admins can define custom forms per template without code changes.
  - Build Customer Directory & Order Queue filterable by all 9 order statuses.
  - Build **Order Workbench**:
    - View submitted dynamic form data (EN/HI) + download customer raw photos/media via signed S3 URLs.
    - Enforce valid status transitions (`In Review`, `Building`, `Ready for Review`, `On Hold`, `Cancelled`) via Backend State Machine.
  - Build `InvitationsModule` deliverable endpoints (`backend/src/invitations/`) and Admin **Deliverable Uploader** for watermarked `PREVIEW` and unwatermarked `FINAL` assets.
- **Exit Criteria**:
  - Admin can create a new template with custom pages/sections, review an incoming order, move it through `In Review -> Building`, and upload a watermarked preview (`Ready for Review`).

---

### Phase 4: Preview Review, 2-Revision Cycle & Razorpay Payment Unlock (Weeks 8–9)
**Goal**: Complete the core business loop from blurred/watermarked preview to paid lifetime unlock.

- **Tasks**:
  - Build Customer `ProtectedPreviewPlayer` showing only the watermarked/blurred `PREVIEW` deliverable.
  - Implement 2-Revision Workflow (`POST /orders/:id/revisions`):
    - Enforce `revision_count < 2` transactionally.
    - Transition to `Changes Requested`, notify admin, and allow admin to upload v2/v3 preview.
    - Disable revision button cleanly when `2/2` revisions are used.
  - Implement Preview Approval (`POST /orders/:id/approve-preview` -> `Payment Pending`).
  - Integrate **Razorpay** (`PaymentsModule` + Frontend `RazorpayCheckoutButton`):
    - Create Razorpay order -> Checkout modal -> Signature verification -> Idempotent Webhook (`payment.captured`).
    - Automatically transition order to `Completed` and unlock `FINAL` deliverables.
  - Build Admin Payments Ledger & manual reconciliation action.
- **Exit Criteria**:
  - End-to-end E2E test passes for: `Submitted -> Ready for Review -> Changes Requested (x2) -> Payment Pending -> Razorpay Capture -> Completed -> Final Download Unlocked`.
  - Confirmed that `GET /orders/:id/final` returns `403 Forbidden` prior to payment capture.

---

### Phase 5: Lifetime Hosted Web Invitations (`/i/{slug}`), Bilingual Polish & Support (Weeks 10–11)
**Goal**: Deliver hosted web wedding pages on the main domain, full Hindi/English localization, and customer support.

- **Tasks**:
  - Implement Backend `InvitationsModule` (`GET /invitations/:slug`) returning unlocked `WEB` invitation payloads.
  - Build Next.js SSR route `/i/[slug]` with `generateMetadata` for rich WhatsApp/social OpenGraph previews and responsive Web Invitation theme rendering (plus `Noto Sans Devanagari` / `Noto Serif Devanagari` fonts).
  - Complete full `en.json` and `hi.json` UI translations across Customer Frontend and localized validation messages.
  - Implement Support endpoints (`users/` & `admins/`: customer ticket creation/replies + Admin Support Desk inbox).
  - Implement `NotificationsModule` (`backend/src/notifications/`: transactional emails on Order Submitted, Preview Ready, Payment Receipt, Order Completed, Support Reply).
- **Exit Criteria**:
  - Paid `WEB` orders are accessible at `https://<main-domain>/i/<slug>` with clean WhatsApp link previews in both English and Hindi.
  - Customers and admins can exchange support messages on orders.

---

### Phase 6: Security Hardening, Testing & Production Launch (Week 12)
**Goal**: Verify production readiness, performance, observability, and zero-downtime deployment.

- **Tasks**:
  - Security audit: Verify private S3 bucket policies, CORS allowlists, rate limiting, JWT rotation, Razorpay live-mode webhook verification, and SQL injection/XSS checks.
  - Configure S3 Lifecycle rules (clean up orphaned `temp/` uploads after 7 days; permanent retention for `finals/`).
  - Set up structured JSON logging, Sentry error tracking, and CloudWatch/uptime health monitoring on `/api/v1/health/ready`.
  - Run automated E2E Playwright/Supertest suite against staging environment.
  - Production cutover: Run `prisma migrate deploy`, verify SSL certificates, CloudFront CDN, and execute smoke test on live Razorpay ₹1 verification order.
- **Exit Criteria**:
  - All P0/P1 security checks and E2E flows pass; production monitoring and automated daily RDS backups are active.

---

## 3. Testing & Quality Assurance Strategy

| Test Layer | Tooling | Scope |
| :--- | :--- | :--- |
| **Unit Tests** | Jest (Backend & Frontend) | Order State Machine transitions, 2-revision limit guard, Razorpay HMAC signature helper, dynamic Zod schema builder. |
| **API Integration Tests** | Jest + Supertest + Test PostgreSQL | Full controller -> service -> Prisma -> DB flows, RBAC denial checks (Customer trying Admin routes), payment idempotency. |
| **End-to-End (E2E) Tests** | Playwright | Customer registration -> filter templates -> form submit -> Admin preview upload -> 2 revisions -> Razorpay mock checkout -> Final unlock & `/i/{slug}` render. |
| **Security & Regression** | Automated CI checks | `npm audit`, ESLint, `tsc --noEmit`, verifying private S3 keys are never leaked in unauthenticated/unpaid API responses. |

---

## 4. Pre-Implementation Review Checklist

Before starting Phase 0 coding, review the open questions in [PROJECT_REQUIREMENTS.md](file:///c:/Users/HP/Desktop/WeddingInvitationPlatform/docs/PROJECT_REQUIREMENTS.md#L121-L154) and sign off on:
1. Web invitation delivery format (**Option A** structured React themes vs. **Option B** uploaded static HTML bundles).
2. Hosted invitation URL prefix (`/i/{slug}` vs. root `/{slug}`).
3. Auth scope for v1 (Email/Password vs. Mobile OTP / Google OAuth).
4. Anti-spam guardrails before manual design starts (`In Review` gate / phone verification / token fee).
5. GST invoicing & notification channels (Email vs. WhatsApp API).
