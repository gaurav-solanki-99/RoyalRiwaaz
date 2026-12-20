# Admin Panel Workflow — Wedding Invitation Maker Platform

## 1. End-to-End Admin Operations Overview

The **Admin Panel (`admin-panel/`)** is used by platform administrators and invitation designers to configure templates and dynamic forms, manage customers, review submitted wedding details, manually prepare invitations, upload watermarked previews and unwatermarked finals, reconcile Razorpay payments, and handle customer support.

### 1.1 High-Level Admin Flow Diagram

```mermaid
flowchart TD
    A([Admin Opens Admin Panel]) --> B[Admin Login\nJWT + ADMIN / SUPER_ADMIN Role Guard]
    B --> C[Admin Dashboard & Analytics\nOrder Counts by 9 Statuses, Revenue, Support Queue]

    C --> D{Select Admin Workflow}

    D -->|1. Catalog & Pricing| E1[Manage Template Categories EN/HI]
    E1 --> E2[Create / Edit Template\nWEB / VIDEO / PDF | Animated | Price INR]
    E2 --> E3[Configure Template Pages & Sections\nDynamic Form Field Schemas]
    E3 --> E4[Upload Sample Preview & Publish]

    D -->|2. Order Processing| F1[Open Order Queue\nFilter: SUBMITTED / CHANGES_REQUESTED]
    F1 --> F2[Set Status: IN_REVIEW\nInspect Bride/Groom, Family, Events & S3 Photos]
    F2 --> F3{Info & Media Complete?}
    F3 -- Missing / Unclear --> F4[Set Status: ON_HOLD\nNotify Customer via Support / Email]
    F3 -- Complete --> F5[Set Status: BUILDING\nDownload Raw Assets via Signed S3 URLs]
    F5 --> F6[Manually Create Invitation Externally\nor Configure Web Theme Payload]
    F6 --> F7[Upload Blurred / Watermarked PREVIEW\nSet Status: READY_FOR_REVIEW]
    F7 --> F8{Customer Action}
    F8 -- CHANGES_REQUESTED --> F1
    F8 -- Approved & Paid --> F9[Upload / Verify Unwatermarked FINAL\nAssign /i/slug for WEB]
    F9 --> F10[Order COMPLETED\nCustomer Lifetime Access Enabled]

    D -->|3. Users, Finance & Care| G1[Manage Customers & Account Status]
    D -->|3. Users, Finance & Care| G2[Inspect Razorpay Payments & Reconcile]
    D -->|3. Users, Finance & Care| G3[Respond to Support Tickets & Send Notifications]
```

---

## 2. Detailed Admin Workflows

### 2.1 Admin Authentication & Dashboard Analytics
1. Admin authenticates at `/login` (`POST /api/v1/auth/admin/login`). Backend `RolesGuard` ensures only `ADMIN` or `SUPER_ADMIN` tokens can access `/api/v1/admin/*`; `CUSTOMER` accounts are redirected to `/unauthorized`.
2. Dashboard (`/dashboard`) calls `GET /api/v1/admin/dashboard/overview` (with optional `from`/`to` date-range filters) and displays real PostgreSQL-backed metrics:
   - Total customers, templates (published vs draft), orders (pending/completed/cancelled), and open support tickets.
   - Live bar distribution across all 9 order statuses (`SUBMITTED`, `IN_REVIEW`, `BUILDING`, `READY_FOR_REVIEW`, `CHANGES_REQUESTED`, `PAYMENT_PENDING`, `COMPLETED`, `ON_HOLD`, `CANCELLED`).
   - Successful payment count & captured INR revenue, plus Recent Orders, Recent Customers, and Recent Admin Activities tables.
   - Sidebar sections (`Dashboard`, `Customers`, `Templates`, `Categories`, `Orders`, `Payments`, `Notifications`, `Support`, `Settings`) with clear pending-phase notices for modules not yet implemented.

### 2.2 Template, Category, Page & Dynamic Section Configuration
1. **Categories**: Admin creates/orders wedding categories with bilingual `nameEn` and `nameHi`.
2. **Templates & Pricing**:
   - Admin defines format (`WEB`, `VIDEO`, `PDF`), `isAnimated`, supported languages (`EN`, `HI`, `BOTH`), template-wise `priceInr` (and optional `mrpInr`), and uploads public thumbnail + watermarked sample preview to S3 (`public/`).
3. **Pages & Sections Builder**:
   - Admin adds ordered `template_pages` (e.g., *Cover*, *Couple*, *Family*, *Events*, *Venue*).
   - Inside each page, Admin adds `template_sections` and configures `fields_schema` (field key, input type, required validation, max repeatable items, EN/HI labels & placeholders).
   - Changes take effect immediately for new orders without altering `form_schema_snapshot` on existing orders.

### 2.3 Order Management & Manual Invitation Creation Workbench
1. **Orders Queue & Filtering (`/orders`)**:
   - Admin browses all customer orders with real-time counts across the 9 `OrderStatus` values (`GET /api/v1/admin/orders/statistics`), filters by status, template format, language, date range, and text search (`orderNumber`, customer name/email, template title).
2. **Queue Triage & Notes Workbench (`/orders/[id]`)**:
   - Admin opens an order workbench (`GET /api/v1/admin/orders/:id`) to inspect structured Bride/Groom, family, ceremony events & venues, and customer customization notes.
   - Admin transitions statuses strictly along valid state-machine edges (`PATCH /api/v1/admin/orders/:id/status`) with confirmation prompts, optional customer-visible vs internal history notes, and automatic customer in-app notifications.
   - Admin maintains separate **Internal Admin Notes** (hidden from customers) and **Customer-Visible Remarks** (`PATCH /api/v1/admin/orders/:id/notes`).
3. **Handling Revisions & Extra Revision Allowance**:
   - When a customer requests changes (`CHANGES_REQUESTED`), Admin reviews revision feedback in `/orders/[id]`, updates status (`PENDING` → `IN_PROGRESS` → `RESOLVED` / `REJECTED`) with an `adminResponse` (`PATCH /api/v1/admin/orders/:id/revisions/:revisionId`), and transitions the order back to `BUILDING` → `READY_FOR_REVIEW`.
   - When needed, Admin grants additional free or paid-required revision slots (`POST /api/v1/admin/orders/:id/revisions/grant`).
4. **Invitation Delivery Workbench (Step 10 — WEB, VIDEO & PDF)**:
   - Inside `/orders/[id]`, Admin sees live storage readiness (`GET /api/v1/admin/storage/status`), uploads watermarked `VIDEO`/`PDF` previews or configures `WEB` theme/slug/payload drafts (`POST /api/v1/admin/orders/:orderId/deliverables`), and safely replaces assets (`POST /api/v1/admin/deliverables/:id/replace`).
   - Clicking **Mark Preview Ready** (`POST /api/v1/admin/deliverables/:id/preview`) moves `BUILDING` -> `READY_FOR_REVIEW` and creates a customer in-app notification.
   - **Publish Final Invitation** (`POST /api/v1/admin/deliverables/:id/publish`) validates completeness AND strictly checks verified payment (`CAPTURED`) in `PaymentsModule` before unlocking `/i/[slug]` or final S3 signed downloads and transitioning the order to `COMPLETED`.
5. **Razorpay Payment Verification & Unlocking (Step 11)**:
   - Once customer approves preview (`PAYMENT_PENDING`) with final deliverable staged, customer pays via Razorpay Checkout (`POST /api/v1/payments/orders/:orderId/checkout` -> `POST /api/v1/payments/verify` or `POST /api/v1/payments/webhook`).
   - Verified `CAPTURED` payments automatically transition order -> `COMPLETED` and unlock the staged `FINAL` deliverable; Admins monitor all attempts, GST snapshots, and webhook payloads cleanly in `/payments` and `/payments/[id]`.

### 2.4 Payment, User & Support Management
- **User Management**: Search customers, inspect past orders/payments, activate/suspend abusive accounts.
- **Payment Management (`/payments` & `/payments/[id]`)**: Filter read-only Razorpay transactions by status, payment method, order number, customer, and date range; inspect subtotal/GST breakdown, Razorpay identifiers, failure reasons, and webhook audit payloads (no manual fake-capture bypasses).
- **Customer Support & Notifications**: Reply to customer support tickets linked to orders, update ticket status (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`), and view system-triggered notification delivery logs.
