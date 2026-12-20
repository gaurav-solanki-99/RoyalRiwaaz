# Project Requirements & Analysis — Wedding Invitation Maker Platform

## 1. Executive Summary

The **Wedding Invitation Maker Platform** is a full-stack, SaaS-style managed digital invitation platform where customers browse curated wedding invitation templates (**Web Page**, **Video**, or **PDF**; **animated** or **non-animated**), customize their wedding details through template-driven dynamic forms, upload photos and media, review watermarked/blurred previews prepared manually by an admin/design team, request up to two revisions, complete payment via **Razorpay**, and gain **lifetime access** to their unlocked final invitation (including hosted individual wedding pages on the main website URL).

The platform consists of three primary applications backed by shared infrastructure:
1. **Customer Frontend Website** (`frontend/`) — Next.js, React, TypeScript, Tailwind CSS
2. **Admin Panel** (`admin-panel/`) — Next.js, React, TypeScript, Tailwind CSS
3. **Backend API** (`backend/`) — Node.js, NestJS, Prisma ORM, PostgreSQL, AWS S3, Razorpay

---

## 2. User Roles & Personas

| Role | Primary Application | Description |
| :--- | :--- | :--- |
| **Guest (Unauthenticated Visitor)** | Customer Frontend | Browses public template catalog, views template previews, views unlocked/published public wedding invitation pages (`/{slug}`). |
| **Customer** | Customer Frontend | Registered user who creates orders, fills dynamic wedding forms, uploads media, tracks order statuses, views blurred/watermarked previews, submits up to 2 revision requests, pays via Razorpay, and downloads/shares lifetime invitations. |
| **Admin** | Admin Panel | Platform operator/designer who manages customers, templates, categories, pages/sections, pricing, orders, manual invitation creation, preview & final file uploads, order statuses, payments, and support tickets. |

---

## 3. Functional Requirements

### 3.1 Customer Frontend Website (`frontend/`)

1. **Authentication & Account Management**
   - Customer registration (email, password, full name, phone number, preferred language).
   - Customer login, logout, session refresh, and password reset.
   - Profile management (update contact details, preferred language: English / Hindi).
2. **Template Discovery & Preview**
   - Browse wedding invitation templates grouped by category (e.g., Traditional, Royal, Minimalist, Floral, Modern).
   - Filter templates by:
     - **Format**: Web Page (`WEB`), Video (`VIDEO`), PDF (`PDF`).
     - **Animation**: Animated vs. Non-Animated.
     - **Category**, **Language support** (English / Hindi), and **Price range**.
   - Search templates by title/tags.
   - Preview templates interactively (live Web preview, watermarked sample video player, sample PDF viewer) with clear template-wise pricing displayed.
3. **Dynamic Wedding Information Forms & Media Uploads**
   - Render form fields dynamically based on the selected template's configured **Pages** and **Sections**, covering:
     - **Bride and groom details** (names, parents/intro, couple photos).
     - **Family details** (host names, elders/grandparents, *Swagatam* / RSVP contacts).
     - **Wedding events** (repeatable event blocks: Haldi, Mehendi, Sangeet, Baraat, Pheras, Reception with date, time, venue & Google Maps link).
     - **Custom quotes / mantras** in English or Hindi.
   - Support localized labels, placeholders, and validation messages in **English** and **Hindi**.
   - Allow saving drafts before final order submission (recommended) and validating required fields/media before submission.
   - Direct-to-S3 media upload (couple photos, family portraits, background music/voice notes if configured) with file type, resolution, and size validation.
4. **User Dashboard, Order Submission & Tracking**
   - Submit invitation order with frozen snapshot of selected template, format, pricing, and submitted wedding data.
   - User dashboard displaying order list, in-app notifications, support tickets, and detailed order timeline showing all status updates across the 9 defined statuses.
   - View remaining revision count (`2` revisions maximum per order).
5. **Preview, Revisions & Payment Unlocking**
   - View **blurred/watermarked previews** uploaded by the Admin when order reaches `READY_FOR_REVIEW`.
   - Either:
     - Request changes (creates a revision request if `revision_count < 2`, transitioning status to `CHANGES_REQUESTED`), OR
     - Approve preview and proceed to payment (`PAYMENT_PENDING`).
   - Pay the template-wise order amount securely via **Razorpay Checkout**.
   - Automatic verification via Razorpay signature + webhook reconciliation.
6. **Lifetime Access & Hosted Wedding Pages**
   - Upon `COMPLETED` status (after successful payment):
     - **Web Page Invitations**: Hosted on the main website URL (e.g., `https://<main-domain>/i/<unique-slug>`), publicly shareable with guests for lifetime.
     - **Video / PDF Invitations**: Unwatermarked, high-resolution final downloads accessible anytime from the customer's dashboard for lifetime.

### 3.2 Admin Panel (`admin-panel/`)

1. **Admin Authentication, Dashboard & Analytics**
   - Secure Admin login (`ADMIN` / `SUPER_ADMIN` role enforcement).
   - Analytics overview: order counts across all 9 statuses, revenue totals (INR), preview-to-payment conversion metrics, and open support ticket queue.
2. **User Management**
   - View customer directory, search/filter customers, view customer order history, payment history, and support tickets.
   - Activate/deactivate/suspend customer accounts if needed.
3. **Template, Category, Page, Section & Price Management**
   - Create, edit, publish, archive, and delete **Template Categories** (with EN/HI names and sort order).
   - Create and manage **Invitation Templates**:
     - Metadata (EN/HI title, description, format: `WEB` / `VIDEO` / `PDF`, `is_animated` flag, supported languages, preview thumbnails/sample assets).
     - **Template-wise Pricing** (base price, optional discount/sale price, currency INR).
   - Configure **Template Pages** (e.g., Cover Page, Couple Story, Family, Events, Venue, RSVP/Footer) and **Template Sections** (dynamic field schemas: field key, input type such as text, textarea, date, time, image upload, URL, repeaters for multiple events, required rules, EN/HI labels).
4. **Order Management & Manual Creation Workflow**
   - Dashboard queue filterable by all 9 order statuses, template format, and SLA/submission date.
   - Review customer-submitted dynamic wedding data and download/inspect uploaded high-res photos & media.
   - **Manual Invitation Preparation**:
     - For `VIDEO`/`PDF`: Designer creates invitation externally and uploads both the **blurred/watermarked preview file** and **unwatermarked final file**.
     - For `WEB`: Admin/designer builds/configures the web invitation bundle or structured web page data/theme overrides, uploads/publishes preview state (watermarked/blurred) and final unlocked state.
   - Update order status with mandatory or optional internal/customer-facing notes (enforcing valid state transitions).
   - Track revision requests (`1/2`, `2/2`) and mark revisions resolved.
5. **Payment Management**
   - View all Razorpay transactions, order-payment mapping, payment status (`CREATED`, `AUTHORIZED`, `CAPTURED`, `FAILED`, `REFUNDED`), transaction IDs, and webhook reconciliation logs.
   - Manually verify or reconcile edge-case payments if webhook delivery failed.
6. **Customer Support & Notifications**
   - View and respond to customer support tickets (linked optionally to an order) and update ticket statuses (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`).
   - Trigger/audit transactional notifications on order status changes, preview uploads, payment captures, and support replies.

---

## 4. Business Rules & Order Lifecycle

### 4.1 Core Business Rules

| ID | Rule | Enforcement Mechanism |
| :--- | :--- | :--- |
| **BR-01** | **Two Revisions Per Order** | `orders.max_revisions = 2`. Customers can trigger `CHANGES_REQUESTED` only while `revision_count < 2`. Backend enforces atomically inside a DB transaction. |
| **BR-02** | **Template-Wise Pricing** | Each template defines its own price (`templates.price_inr`). Order captures a price snapshot (`orders.amount_inr`) at order creation time so future template price edits do not alter existing orders. |
| **BR-03** | **Hindi & English Support** | UI copy (i18n) and template/form metadata support both `en` and `hi` locales. Customers choose invitation language (`EN`, `HI`, or `BOTH`) per order. |
| **BR-04** | **Payment-Gated Final Access** | Unwatermarked final files (`VIDEO`/`PDF`) and unwatermarked public hosted `WEB` pages are strictly blocked by backend authorization and S3 signed URL logic until `orders.status == 'COMPLETED'` and a verified `CAPTURED` payment exists. |
| **BR-05** | **Main Website URL Hosting** | Individual Web Page invitations are served directly under the main customer website domain (e.g., `/i/{slug}` or `/{slug}`), rendered dynamically via Next.js with SEO/OpenGraph metadata (WhatsApp link preview support). |
| **BR-06** | **Manual Invitation Preparation** | No automated video/PDF rendering engine is required in MVP; Admins manually craft invitations using submitted data/assets and upload preview/final artifacts through the Admin Panel. |
| **BR-07** | **Lifetime Access** | Completed orders never expire; final deliverables remain stored in durable AWS S3 storage and hosted web pages remain active indefinitely. |

### 4.2 Order Statuses & Valid State Transitions

The system must support these exact **9 order statuses**:
1. `SUBMITTED` — Customer has submitted the wedding form & media.
2. `IN_REVIEW` — Admin has picked up the order and is validating submitted data/photos.
3. `BUILDING` — Admin/designer is manually creating the invitation.
4. `READY_FOR_REVIEW` — Admin has uploaded the blurred/watermarked preview for customer review.
5. `CHANGES_REQUESTED` — Customer rejected the preview and requested revisions (max 2 times).
6. `PAYMENT_PENDING` — Customer approved the preview (or admin moved to billing) and Razorpay payment is awaited.
7. `COMPLETED` — Payment succeeded; final invitation unlocked / web page published for lifetime.
8. `ON_HOLD` — Paused (e.g., missing customer photos, unclear details, or admin hold).
9. `CANCELLED` — Order cancelled before completion.

```
SUBMITTED ──► IN_REVIEW ──► BUILDING ──► READY_FOR_REVIEW
                  │            ▲                │
                  ▼            │                ├──► CHANGES_REQUESTED (rev <= 2) ──► BUILDING
               ON_HOLD ◄───────┘                │
                  │                             └──► PAYMENT_PENDING ──► COMPLETED
                  ▼
              CANCELLED (allowed from non-COMPLETED states prior to capture)
```

---

## 5. Non-Functional Requirements

- **Security**:
  - JWT access tokens (short-lived) + HTTP-only secure refresh tokens.
  - Role-Based Access Control (`CUSTOMER`, `ADMIN`, `SUPER_ADMIN`).
  - Strict S3 bucket privacy (zero public bucket listing; private buckets for customer raw media, previews, and paid final files; pre-signed URLs with short TTLs).
  - Razorpay HMAC-SHA256 signature verification on both checkout callback and server-to-server webhooks.
  - Input validation (`class-validator` / `zod`), rate limiting, Helmet security headers, and strict CORS origins.
- **Performance & Scalability**:
  - SSR / ISR on Next.js Customer Frontend for fast catalog browsing and instant OpenGraph previews when wedding invitations are shared on WhatsApp.
  - Direct client-to-S3 multipart/presigned uploads so large photos/videos never bottleneck the NestJS API server.
  - CloudFront CDN in front of public template thumbnails and published static/media assets.
- **Localization & Typography**:
  - UTF-8 (`utf8mb4` / PostgreSQL UTF-8) everywhere to cleanly store Devanagari script (Hindi).
  - Proper Hindi web fonts (e.g., *Noto Sans Devanagari*, *Noto Serif Devanagari*, *Poppins*) bundled in Next.js.
- **Reliability & Auditability**:
  - Immutable `order_status_history` log recording every status change, actor, and timestamp.
  - Webhook idempotency keys to prevent duplicate payment processing.

---

## 6. Missing Requirements & Clarifying Decisions Needed

Before writing application code, the following product/business ambiguities should be confirmed with stakeholders:

1. **Order Creation vs. Draft Flow & Upfront Deposit**:
   - Currently, customers submit an order (`Submitted`), admin builds manually (`Building`), and payment happens near the end (`Payment Pending` -> `Completed`).
   - *Gap*: Because manual design work happens **before** payment, what prevents users from submitting spam orders or abandoning after preview? Should there be a small booking/token fee upfront, an order submission limit per unverified account, or phone/email OTP verification before submitting?
2. **Post-2-Revision Behavior**:
   - Business rule states *"Two revisions per order"*.
   - *Gap*: What happens if a customer still wants a 3rd revision? Is the "Request Changes" button simply disabled (forcing approval/cancellation/support contact), or can Admin grant an extra paid/free revision override?
3. **Web Page Invitation Hosting Mechanism**:
   - For `WEB` templates, Admin *"manually creates wedding invitations"* and *"uploads preview and final invitation files"*, while *"Main website URL will host individual wedding invitation pages"*.
   - *Gap*: How will Admin upload/publish a custom `WEB` invitation? Options:
     - **Option A (Structured Data + React Template Engine)**: Frontend renders a React template component using JSON content edited/approved by Admin (plus custom CSS/overrides). Preview applies a CSS blur/watermark overlay and disables sharing.
     - **Option B (Uploaded Static HTML/JS/CSS Bundle)**: Admin builds a static site zip, uploads to S3, and main domain proxies/serves `/i/{slug}` from S3/CDN.
     - *Recommendation*: Support Option A primarily (fast, consistent, SEO/WhatsApp OG friendly, easy watermark preview) or clarify if designers upload custom HTML bundles.
4. **URL Path Structure for Hosted Invitations**:
   - *Gap*: Should individual invitations live at `domain.com/i/{slug}` (recommended to avoid route collisions with `/templates`, `/orders`, `/login`, `/admin`) or `domain.com/{slug}` (requires a reserved-slug blocklist)?
5. **Authentication Method**:
   - *Gap*: Standard Email + Password only, or also Mobile OTP (very common for Indian wedding platforms) and Google OAuth?
6. **Guest Interactive Features on Web Invitations**:
   - *Gap*: Are Web Page invitations view-only digital cards, or do they need guest **RSVP forms**, **Countdown timers**, **Background music toggle**, and **Google Maps embeds**?
7. **Taxation / GST & Invoicing**:
   - *Gap*: Using Razorpay in India usually requires GST calculation (e.g., 18% GST inclusive or exclusive) and downloadable PDF tax invoices/receipts.
8. **Notification Channels**:
   - *Gap*: How should customers be notified when previews are ready or status changes? Email only, or WhatsApp Business API / SMS notifications?
9. **Cancellation & Refund Policy**:
   - *Gap*: Can a customer cancel once the order is in `Building` or `Ready for Review`? Since payment happens at `Payment Pending`, refunds only apply if a payment was captured and later disputed/cancelled.
10. **Admin Team Roles**:
    - *Gap*: Is there a single `ADMIN` role, or should we separate `SUPER_ADMIN` (pricing/payments) from `DESIGNER` (order building/uploads) and `SUPPORT_AGENT`?

---

## 7. Potential Technical Risks & Mitigations

| Risk Area | Risk Description | Severity | Mitigation Strategy |
| :--- | :--- | :---: | :--- |
| **1. Bypassing Blurred / Watermarked Previews** | If the frontend merely applies CSS `filter: blur()` over an unwatermarked video/PDF/image URL, tech-savvy users can open Browser DevTools and download the clean file without paying. | **High** | **Never** send unwatermarked S3 URLs to the client before `Completed`. Admin must upload a *physically watermarked / low-res blurred* preview asset to a separate S3 prefix (`previews/`). Final assets (`finals/`) stay locked behind backend payment verification. For `WEB` previews, serve sanitized preview data/screenshots or server-side redacted preview routes. |
| **2. Large Media & Video Uploads** | Wedding photos (RAW/high-res) and 1080p/4K invitation videos uploaded through NestJS API memory can cause server timeouts or OOM crashes. | **High** | Use **AWS S3 Presigned PUT/Multipart Upload URLs** directly from browser to S3. NestJS only validates metadata and persists the S3 key. Enforce strict MIME-type and max-size policies in S3 presigned conditions. |
| **3. Razorpay Webhook Race Conditions** | Customer might close the browser before frontend `/verify` runs, OR webhook and `/verify` arrive simultaneously, causing duplicate unlock logic or stuck orders. | **High** | Make payment completion **idempotent** using PostgreSQL unique constraint on `razorpay_payment_id` + transactional row lock (`SELECT ... FOR UPDATE`). Treat Razorpay `payment.captured` webhook as the source of truth, backed by `/verify` callback. |
| **4. Hosted Web Invitation URL Collisions & OpenGraph Previews** | If hosted at `/{slug}`, a couple choosing `login` or `orders` breaks app routes; WhatsApp crawlers don't execute heavy client-side JS for link previews. | **Medium** | Host under `/i/{slug}` (or enforce a strict reserved-keyword blocklist if root `/{slug}` is mandated). Use **Next.js Server Components (`generateMetadata`)** to server-render OG title, couple names, and thumbnail image for WhatsApp/social sharing. |
| **5. Hindi (Devanagari) Rendering & Font Issues** | Mixed Hindi/English text in dynamic forms, URLs, or generated web invitations can show broken glyphs or fallback fonts across devices. | **Medium** | Normalize Unicode (`NFC`), validate slug generation to transliterate/ASCII-only slugs even when wedding title is Hindi, and self-host `Noto Sans Devanagari` / `Noto Serif Devanagari` via `next/font`. |
| **6. Manual Bottleneck & Unbounded Abusive Orders** | Because invitations are built manually before payment, automated bots or casual browsers could flood the Admin queue with fake orders. | **Medium** | Add CAPTCHA/Turnstile or email/phone verification prior to order submission, rate-limit `POST /orders`, and add an `In Review` triage gate before designers invest effort in `Building`. |
| **7. Lifetime Hosting Cost & Asset Orphanage** | Abandoned draft uploads and unpurchased orders can accumulate large S3 storage costs over time. | **Medium** | Tag S3 uploads by lifecycle: automatically expire `temp/` / unattached uploads via S3 Lifecycle Rules after 7 days; archive `Cancelled` order assets after 90 days; keep `Completed` order final assets in S3 Standard / Intelligent-Tiering permanently. |
| **8. Dynamic Form Schema Drift** | Editing a template's sections/fields after customers have already placed orders could break historical order viewing in Admin Panel. | **Medium** | Snapshot the active `template_sections` schema (or field labels) inside the `orders` record (`form_schema_snapshot` JSONB) at order submission time so historical orders always render accurately. |
