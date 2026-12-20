# Database Architecture & Schema Design — Wedding Invitation Maker Platform

## 1. Database Architecture Principles

- **Engine**: PostgreSQL 16+ (full UTF-8 / Devanagari support, ACID transactions, `JSONB` via Prisma `Json`, partial/composite indexes).
- **ORM**: Prisma ORM (`apps/backend/prisma/schema.prisma`) integrated into NestJS via `DatabaseModule` and `PrismaService` (`apps/backend/src/database/`).
- **Primary Keys**: UUID v4 (`@default(uuid()) @db.Uuid`) across all 17 domain tables to prevent enumeration attacks.
- **Immutability & Snapshotting**:
  - `orders` snapshots `amount_inr`, `template_format_snapshot`, and `form_schema_snapshot` at submission time so template edits never corrupt historical orders.
  - `order_status_history` and `payments` act as append-only audit trails.
- **Soft Deletes**: Core user and catalog tables (`users`, `template_categories`, `templates`) include `deleted_at` timestamps to preserve foreign-key integrity on lifetime orders.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : has
    USERS ||--o{ EMAIL_VERIFICATION_TOKENS : has
    USERS ||--o{ PASSWORD_RESET_TOKENS : has
    USERS ||--o{ ORDERS : places
    USERS ||--o{ ORDER_MEDIA : uploads
    USERS ||--o{ ORDER_REVISIONS : requests
    USERS ||--o{ ORDER_STATUS_HISTORY : changes
    USERS ||--o{ INVITATION_DELIVERABLES : uploads
    USERS ||--o{ PAYMENTS : pays
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ SUPPORT_TICKETS : opens
    USERS ||--o{ SUPPORT_MESSAGES : sends

    TEMPLATE_CATEGORIES ||--o{ TEMPLATES : contains
    TEMPLATES ||--o{ TEMPLATE_PAGES : defines
    TEMPLATE_PAGES ||--o{ TEMPLATE_SECTIONS : contains
    TEMPLATES ||--o{ ORDERS : ordered_as

    ORDERS ||--o{ ORDER_MEDIA : includes
    ORDERS ||--o{ ORDER_REVISIONS : tracks
    ORDERS ||--o{ ORDER_STATUS_HISTORY : logs
    ORDERS ||--o{ INVITATION_DELIVERABLES : produces
    ORDERS ||--o{ PAYMENTS : billed_via
    ORDERS ||--o{ NOTIFICATIONS : triggers
    ORDERS ||--o{ SUPPORT_TICKETS : relates_to

    SUPPORT_TICKETS ||--o{ SUPPORT_MESSAGES : contains
```

---

## 3. Core PostgreSQL Enums (Aligned with `@wedding/shared-types`)

| Enum | Values |
| :--- | :--- |
| `UserRole` | `CUSTOMER`, `ADMIN`, `SUPER_ADMIN` |
| `LanguageCode` | `EN`, `HI`, `BOTH` |
| `TemplateFormat` | `WEB`, `VIDEO`, `PDF` |
| `OrderStatus` | `SUBMITTED`, `IN_REVIEW`, `BUILDING`, `READY_FOR_REVIEW`, `PAYMENT_PENDING`, `COMPLETED`, `CHANGES_REQUESTED`, `ON_HOLD`, `CANCELLED` |
| `MediaType` | `IMAGE`, `VIDEO`, `AUDIO`, `DOCUMENT` |
| `DeliverableStage` | `PREVIEW`, `FINAL` |
| `DeliverableStatus` | `DRAFT`, `PREVIEW_READY`, `PUBLISHED`, `ARCHIVED` |
| `PaymentStatus` | `CREATED`, `AUTHORIZED`, `CAPTURED`, `FAILED`, `REFUNDED` |
| `TicketStatus` | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |
| `RevisionStatus` | `PENDING`, `IN_PROGRESS`, `RESOLVED`, `REJECTED` |
| `NotificationChannel` | `IN_APP`, `EMAIL` |

---

## 4. Entity Specifications (17 Models)

### 4.1 User & Authentication Foundation
- **`User` (`users`)**: Stores customers and admins (`email`, `password_hash`, `full_name`, `phone`, `role`, `preferred_language`, `is_email_verified`, `is_active`, timestamps, `deleted_at`).
- **`Session` (`sessions`)**: Stores hashed refresh tokens (`refresh_token_hash`), client metadata (`user_agent`, `ip_address`), `expires_at`, and `revoked_at`.
- **`EmailVerificationToken` (`email_verification_tokens`)**: Time-limited hashed verification tokens (`token_hash`, `expires_at`, `consumed_at`).
- **`PasswordResetToken` (`password_reset_tokens`)**: Time-limited hashed password reset tokens (`token_hash`, `expires_at`, `consumed_at`).

### 4.2 Template Management
- **`TemplateCategory` (`template_categories`)**: Bilingual (`name_en`, `name_hi`) categories (`Traditional`, `Royal`, `Modern`, `Floral`, `Luxury`, `Minimal`, `Cultural`, `Destination`) with `slug`, `sort_order`, and `is_active`.
- **`Template` (`templates`)**: Stores format (`WEB`, `VIDEO`, `PDF`), `is_animated`, `is_featured`, `supported_language` (`EN`, `HI`, `BOTH`), template-wise `price_inr` and optional `mrp_inr` (in paise), `thumbnail_url`, `sample_preview_url`, `web_theme_key`, dynamic JSON configs (`animation_config`, `layout_config`, `theme_config`), and `is_published`.
- **`TemplatePage` (`template_pages`)**: Ordered wizard steps (`page_key`, `title_en`, `title_hi`, `sort_order`, `is_enabled`) with unique `(template_id, page_key)`.
- **`TemplateSection` (`template_sections`)**: Configurable dynamic form sections (`section_key`, `section_type`, `is_repeatable`, `max_items`, `fields_schema` JSONB, `default_content` JSONB, `sort_order`) with unique `(page_id, section_key)`.

### 4.3 Order Management & Deliverables
- **`Order` (`orders`)**: Captures `order_number`, `status` (9-state enum), `invitation_language`, `template_format_snapshot`, `amount_inr`, `form_schema_snapshot` (`Json`), `wedding_data` (`Json`), `customer_notes`, `admin_notes` (internal staff only), `customer_visible_remarks`, unique `(customer_id, idempotency_key)` to guard against duplicate submissions, `revision_count`, `max_free_revisions` (default `2`), `extra_revisions_granted`, `extra_revision_paid_only`, `extra_revision_fee_inr`, unique `invitation_slug` for lifetime `/i/{slug}` hosting, `submitted_at`, and `completed_at`.
- **`OrderMedia` (`order_media`)**: Tracks customer-uploaded photos/audio/video (`s3_key`, `field_key`, `media_type`, `original_filename`, `mime_type`, `size_bytes`).
- **`OrderRevision` (`order_revisions`)**: Tracks customer change requests (`revision_number`, `feedback`, `attachment_s3_keys`), lifecycle state (`status`: `RevisionStatus`, `admin_response`), and admin-controlled extra/paid revision fields (`is_extra`, `is_paid`, `extra_fee_inr`, `granted_by_admin_id`, `resolved_by`, `resolved_at`).
- **`OrderStatusHistory` (`order_status_history`)**: Append-only audit log of every `from_status -> to_status` transition, `changed_by`, `note`, and `is_customer_visible` visibility flag.
- **`InvitationDeliverable` (`invitation_deliverables`)**: Stores versioned `PREVIEW` and `FINAL` deliverables (`template_id`, `stage`, `status`: `DeliverableStatus`, `format`, `public_slug`, `web_theme_key`, `s3_key` / `preview_s3_key` / `final_s3_key`, file metadata `original_filename` / `mime_type` / `size_bytes`, sanitized `web_payload` JSON, `uploaded_by`, `published_at`, `completed_at`, and `is_active`). Raw file binaries are stored in private AWS S3 (never inside PostgreSQL).

### 4.4 Payments, Notifications & Support
- **`Payment` (`payments`)**: Stores Razorpay transaction mapping and server-frozen pricing/GST snapshots (`razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`, `receipt`, `subtotal_inr`, `gst_amount_inr`, `tax_rate_percent`, `tax_pricing_mode`, `amount_inr`, `currency`, `status`, `payment_method`, `failure_reason`, `webhook_event_id`, `idempotency_key`, `webhook_payload`, `paid_at`). Unique constraints on `razorpay_order_id`, `razorpay_payment_id`, and `(order_id, idempotency_key)` prevent cross-order payment replay or duplicate checkout charges.
- **`PaymentWebhookEvent` (`payment_webhook_events`)**: Tracks unique `event_id` values processed from `POST /api/v1/payments/webhook` (`event_type`, `razorpay_order_id`, `razorpay_payment_id`, `payload`, `processed_at`) for strict idempotent webhook handling across retries and out-of-order arrivals.
- **`Notification` (`notifications`)**: Stores user notifications (`channel`: `IN_APP` / `EMAIL`, `title`, `body`, `is_read`, `sent_at`, optional `order_id`).
- **`SupportTicket` (`support_tickets`) & `SupportMessage` (`support_messages`)**: Customer support threads linked optionally to an order (`ticket_number`, `subject`, `status`, messages, optional `attachment_s3_key`).

---

## 5. Indexing Strategy

- **Catalog Filtering**: Composite index `templates(is_published, format, is_animated, category_id)` for fast template catalog queries.
- **Order Queues & Dashboards**: Composite indexes `orders(status, submitted_at DESC)` (Admin queue) and `orders(customer_id, created_at DESC)` (Customer dashboard).
- **Hosted Invitations**: Unique index on `orders(invitation_slug)` for instant `/i/{slug}` lookup.
- **Deliverable Lookup**: Composite index `invitation_deliverables(order_id, stage, is_active)` and unique `(order_id, stage, version)`.
- **Payment Idempotency**: Unique indexes on `payments(razorpay_order_id)` and `payments(razorpay_payment_id)`.
- **Unread Notifications**: Composite index `notifications(user_id, is_read, created_at DESC)`.
- **Token Security**: Unique indexes on `sessions(refresh_token_hash)`, `email_verification_tokens(token_hash)`, and `password_reset_tokens(token_hash)`.

---

## 6. Local PostgreSQL Setup, Migrations & Seeding

### 6.1 Local PostgreSQL Setup
1. Install PostgreSQL 16+ locally and create an empty database (e.g., `wedding_invitation_db`).
2. Copy `apps/backend/.env.example` to `apps/backend/.env` and set `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/wedding_invitation_db?schema=public"
   ```

### 6.2 Schema Validation & Prisma Client Generation
```bash
pnpm db:validate
pnpm db:generate
```

### 6.3 Applying Migrations
- **Apply checked-in migrations** (`apps/backend/prisma/migrations/`):
  ```bash
  pnpm db:migrate:deploy
  ```
- **Create a new migration during future schema changes** (requires running PostgreSQL):
  ```bash
  pnpm db:migrate:dev -- --name <migration_name>
  ```

### 6.4 Running Seed Data (Idempotent)
Seed data definitions live in `database/seed/` (`categories.data.ts`, `templates.data.ts`) and are executed idempotently via `apps/backend/prisma/seed.ts` using `upsert`:
```bash
pnpm db:seed
```
Seeds **8 template categories** (`Traditional`, `Royal`, `Modern`, `Floral`, `Luxury`, `Minimal`, `Cultural`, `Destination`) and **6 sample templates** across `WEB`, `VIDEO`, and `PDF` formats (`EN`, `HI`, `BOTH`) with Bride/Groom, Family, and Wedding Events dynamic sections.
