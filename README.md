# Wedding Invitation Maker Platform

A production-ready, bilingual (**English & Hindi**) Wedding Invitation Maker Platform built as a **pnpm** monorepo.

## Architecture Overview

| Workspace | Package Name | Stack | Port |
| :--- | :--- | :--- | :---: |
| `apps/frontend` | `@wedding/frontend` | Next.js, React, TypeScript, Tailwind CSS | `3000` |
| `apps/admin-panel` | `@wedding/admin-panel` | Next.js, React, TypeScript, Tailwind CSS | `3001` |
| `apps/backend` | `@wedding/backend` | NestJS, Node.js, TypeScript, Prisma | `4000` |
| `packages/shared-types` | `@wedding/shared-types` | Shared TypeScript enums & API DTO contracts | — |
| `packages/shared-utils` | `@wedding/shared-utils` | Shared formatting, validation & status helpers | — |
| `packages/ui` | `@wedding/ui` | Shared design tokens & reusable UI primitives | — |

## Folder Structure

```text
WeddingInvitationPlatform/
├── apps/
│   ├── frontend/          # Customer Website & hosted invitations (/i/[slug])
│   ├── admin-panel/       # Admin Dashboard & manual invitation workbench
│   └── backend/           # NestJS REST API (/api/v1)
├── packages/
│   ├── shared-types/      # Domain enums, DTO interfaces & API envelopes
│   ├── shared-utils/      # Price formatting, order state transitions, slug utils
│   └── ui/                # Brand design tokens & shared React components
├── database/              # Seed data & PostgreSQL/Prisma documentation
├── docs/                  # Architecture, DB, API, flows & roadmap docs
└── assets/                # Brand logos, images & design references
```

## Quick Start

```bash
# 1. Install all workspace dependencies
pnpm install

# 2. Build shared packages
pnpm build:packages

# 3. Run all apps in parallel (Frontend :3000, Admin :3001, Backend :4000)
pnpm dev

# Or run individual applications
pnpm dev:frontend
pnpm dev:admin
pnpm dev:backend

# Build, lint, and typecheck all workspaces
pnpm build
pnpm lint
pnpm typecheck
```

## Documentation

See [`docs/`](./docs/) for full specifications:
- [Project Requirements](./docs/PROJECT_REQUIREMENTS.md)
- [System Architecture](./docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](./docs/DATABASE_DESIGN.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [User Flow](./docs/USER_FLOW.md)
- [Admin Flow](./docs/ADMIN_FLOW.md)
- [Development Roadmap](./docs/DEVELOPMENT_ROADMAP.md)
- [Technical Decisions](./docs/TECHNICAL_DECISIONS.md)
