# Customer User Flow — Wedding Invitation Maker Platform

## 1. End-to-End Customer Journey

This document details every step a customer takes on the **Customer Website (`frontend/`)**, from discovering wedding invitation templates to unlocking and accessing their final invitation for lifetime.

### 1.1 High-Level User Flow Diagram

```mermaid
flowchart TD
    A([Customer Visits Website]) --> B[Select Preferred Language: EN / HI]
    B --> C[Browse Templates Catalog\nFilter: Web / Video / PDF | Animated / Non-Animated | Category]
    C --> D[Open Template Detail & Sample Preview\nView Template-wise Price & Included Sections]
    D --> E{Authenticated?}
    E -- No --> F[Register / Login\nJWT + HttpOnly Refresh Cookie]
    F --> G
    E -- Yes --> G[Start Order: Dynamic Wedding Form]

    subgraph DynamicForm["Dynamic Wedding Details & Media Capture"]
        G --> G1[Step 1: Bride & Groom Details]
        G1 --> G2[Step 2: Family Details]
        G2 --> G3[Step 3: Wedding Events & Venues]
        G3 --> G4[Step 4: Upload Photos & Media\nDirect Presigned PUT to AWS S3]
        G4 --> G5[Review Summary & Submit Order]
    end

    G5 --> H[Order Created: SUBMITTED]
    H --> I[User Dashboard: Track Order Status\nIN_REVIEW -> BUILDING]
    I --> J{Status == READY_FOR_REVIEW?}
    J -- No --> K[Receive Notification / Poll Dashboard]
    K --> I
    J -- Yes --> L[View Blurred / Watermarked Preview\nSigned S3 Preview URL]

    L --> M{Customer Decision}
    M -- "Request Changes\n(revision_count < 2)" --> N[Submit Revision Feedback\nStatus: CHANGES_REQUESTED\nrevision_count + 1]
    N --> I
    M -- "Revision Limit Reached\n(revision_count == 2)" --> O[Approve Preview, Contact Support,\nor Cancel Order]
    M -- "Approve Preview" --> P[Status: PAYMENT_PENDING]

    P --> Q[Razorpay Checkout Modal]
    Q --> R[Backend Payment Verification\nHMAC Signature + Webhook]
    R --> S{Payment CAPTURED?}
    S -- Failed --> P
    S -- Success --> T[Status: COMPLETED\nFinal Invitation Unlocked]

    T --> U{Template Format}
    U -- WEB --> V[Lifetime Hosted Invitation Page\nmain-domain.com/i/unique-slug]
    U -- VIDEO / PDF --> W[Lifetime High-Res Download\nUnwatermarked S3 Signed URL]
```

---

## 2. Detailed Stage-by-Stage Workflows

### Stage 1: Discovery, Language & Filtering
1. Customer lands on `/` or `/templates`.
2. Customer can toggle interface language between **English (`EN`)** and **Hindi (`HI`)** at any time; labels, descriptions, and Devanagari typography update immediately.
3. Customer filters templates by:
   - **Format**: `WEB`, `VIDEO`, `PDF`
   - **Animation**: `Animated` vs `Non-Animated`
   - **Category**: e.g., Royal, Traditional, Floral, Minimalist
   - **Language Support**: `EN`, `HI`, or `BOTH`
4. Opening `/templates/[slug]` displays the sample preview (watermarked demo video/PDF/web preview), list of template pages/sections, and exact **template-wise price (INR)**.

### Stage 2: Authentication
- Unauthenticated customers clicking **Customize & Order** are routed to `/login` or `/register` with a `redirect` return URL.
- On registration/login, Backend issues a short-lived JWT access token and an `HttpOnly`, `Secure` refresh token cookie.

### Stage 3: Dynamic Wedding Form & Media Upload
1. Frontend fetches the template's configured `pages -> sections -> fields_schema` from `GET /api/v1/templates/:slug`.
2. `features/order-builder/` renders a multi-step wizard tailored to that specific template:
   - **Bride & Groom Details**: Names (EN/HI), nicknames, education/profession (optional), couple photos.
   - **Family Details**: Parents' names, grandparents/maternal-paternal host names (e.g., *Swagatam / R.S.V.P.*).
   - **Wedding Events**: Repeatable event cards (Haldi, Mehendi, Sangeet, Baraat, Pheras, Reception) with date, time, venue name, address, and Google Maps URL.
   - **Media Uploads**: Customer selects photos/audio. Client validates MIME type and size, requests a scoped presigned URL from `POST /api/v1/media/presign`, uploads directly to AWS S3 (`uploads/`), and receives confirmed `mediaId` / `s3Key`.
3. Submitting the form invokes `POST /api/v1/orders`, creating the order in `SUBMITTED` status and snapshotting the template price and form schema.

### Stage 4: Order Tracking & Preview Review
1. Inside `/dashboard/orders` and `/dashboard/orders/[id]`, customer tracks live status across the 9 states (`SUBMITTED`, `IN_REVIEW`, `BUILDING`, `READY_FOR_REVIEW`, `CHANGES_REQUESTED`, `PAYMENT_PENDING`, `COMPLETED`, `ON_HOLD`, `CANCELLED`), views customer-visible status history and designer remarks, and inspects their submitted couple/family/event details.
2. Submitting an order in `OrderWizard` sends a session-scoped `idempotencyKey` to `POST /api/v1/orders` and redirects to `/dashboard/orders/[id]?created=1` with a confirmation banner.
3. **Revision Rule (2 Complimentary Revisions + Admin-Granted Extra Slots)**:
   - While status is `READY_FOR_REVIEW` and `revision_count < maxFreeRevisions + extraRevisionsGranted`, customer can submit structured change requests (`POST /api/v1/orders/:id/revisions`), moving the order to `CHANGES_REQUESTED`, incrementing `revision_count` atomically, and receiving an in-app notification.
   - Once the revision allowance is exhausted, the revision request form is locked with a clear allowance-limit notice unless an Admin grants additional revisions.
4. **Watermarked Preview & Payment-Locked Delivery (Step 10)**:
   - On `/dashboard/orders/[id]`, customer views live preview availability (`GET /api/v1/orders/:id/delivery`), opens watermarked `WEB` inline preview or temporary signed `VIDEO`/`PDF` preview (`GET /api/v1/orders/:id/preview`).
   - Final unwatermarked downloads (`GET /api/v1/orders/:id/final`) and public hosted `/i/[slug]` pages remain strictly locked until payment is verified `CAPTURED` in `PaymentsModule` (Razorpay checkout integration follows in Step 11).

### Stage 5: Payment & Lifetime Unlocking Sequence

```mermaid
sequenceDiagram
    actor C as Customer
    participant FE as Customer Frontend
    participant API as NestJS Backend
    participant RZP as Razorpay Gateway
    participant DB as PostgreSQL
    participant S3 as AWS S3

    C->>FE: Click "Approve Preview & Pay"
    FE->>API: POST /api/v1/orders/:id/approve-preview
    API->>DB: Update status -> PAYMENT_PENDING
    FE->>API: POST /api/v1/payments/orders/:id/checkout
    API->>RZP: Create Razorpay Order (subtotal + configured GST in paise)
    RZP-->>API: razorpayOrderId
    API->>DB: Insert payments (CREATED + GST snapshot)
    API-->>FE: { razorpayOrderId, razorpayKeyId, amountInr, pricing }

    FE->>RZP: Open Razorpay Checkout Modal
    C->>RZP: Complete UPI / Card / NetBanking Payment
    RZP-->>FE: { razorpay_order_id, razorpay_payment_id, razorpay_signature }

    FE->>API: POST /api/v1/payments/verify
    API->>API: Verify HMAC-SHA256 & Fetch Payment Entity
    RZP->>API: POST /api/v1/payments/webhook (payment.captured)
    API->>DB: Tx: Mark payment CAPTURED + Order COMPLETED + Publish FINAL deliverable
    API-->>FE: { verified: true, finalUnlocked: true }

    C->>FE: Access Final Invitation
    FE->>API: GET /api/v1/orders/:id/final
    API->>DB: Verify status == COMPLETED & CAPTURED payment
    API->>S3: Generate Presigned GET URL (finals/...) or return /i/{slug}
    API-->>FE: Unlocked Final Deliverable / Hosted URL
```

### Stage 6: Lifetime Access
- **Web Page Invitations (`WEB`)**: Published at `https://<main-domain>/i/<unique-slug>`. Guests can open the link anytime on mobile/WhatsApp with server-rendered OpenGraph previews.
- **Video / PDF Invitations (`VIDEO` / `PDF`)**: Customer can re-download the unwatermarked, high-resolution final file anytime from their User Dashboard (`GET /api/v1/orders/:id/final`).
