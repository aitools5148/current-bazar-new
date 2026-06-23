# File Tree (top-level)

- backend/
  - src/
  - prisma/
  - package.json
  - prisma/seed.ts
- frontend-new/
  - app/
  - components/
  - lib/
  - package.json
- PROJECT_STATUS.md
- NEXT_STEPS.md
- CHANGELOG.md
# File Tree - Current Bazar

Last updated: 2026-06-22

Generated folders such as `.git`, `.next`, `node_modules`, `dist`, and `backend/src/generated/prisma` are intentionally omitted from this documentation tree.

```text
Current-Bazar/
+-- .gitattributes
+-- .gitignore
+-- API_REFERENCE.md
+-- ARCHITECTURE.md
+-- CHANGELOG.md
+-- CONTINUE_FROM_HERE.md
+-- DATABASE.md
+-- FILE_TREE.md
+-- NEXT_STEPS.md
+-- PROJECT_STATUS.md
+-- README.md
+-- package-lock.json
+-- project-manifest.json
+-- quick-start.bat
+-- backend/
|   +-- .env
|   +-- .env.example
|   +-- package-lock.json
|   +-- package.json
|   +-- prisma.config.ts
|   +-- tsconfig.json
|   +-- prisma/
|   |   +-- schema.prisma
|   |   +-- seed.ts
|   +-- src/
|       +-- app.ts
|       +-- server.ts
|       +-- config/
|       |   +-- env.ts
|       +-- lib/
|       |   +-- prisma.ts
|       +-- middleware/
|       |   +-- auth.middleware.ts
|       |   +-- error.middleware.ts
|       |   +-- validate.middleware.ts
|       +-- modules/
|       |   +-- auth/
|       |   |   +-- auth.routes.ts
|       |   |   +-- auth.schemas.ts
|       |   |   +-- auth.service.ts
|       |   +-- health/
|       |   |   +-- health.routes.ts
|       |   +-- products/
|       |       +-- product.routes.ts
|       |       +-- product.schemas.ts
|       |       +-- product.service.ts
|       +-- types/
|       |   +-- express.d.ts
|       +-- utils/
|           +-- api-error.ts
|           +-- async-handler.ts
+-- frontend/
|   +-- package-lock.json
|   +-- src/
|       +-- app.tsx
+-- frontend-new/
    +-- .gitignore
    +-- AGENTS.md
    +-- CLAUDE.md
    +-- README.md
    +-- eslint.config.mjs
    +-- next-env.d.ts
    +-- next.config.ts
    +-- package-lock.json
    +-- package.json
    +-- postcss.config.mjs
    +-- tsconfig.json
    +-- app/
    |   +-- favicon.ico
    |   +-- globals.css
    |   +-- layout.tsx
    |   +-- page.tsx
    |   +-- cart/page.tsx
    |   +-- wishlist/page.tsx
    |   +-- checkout/page.tsx
    |   +-- orders/page.tsx
    |   +-- products/[id]/page.tsx
    |   +-- seller/page.tsx
    |   +-- admin/page.tsx
    |   +-- components/
    |   |  +-- LoadingSpinner.tsx
    |   |  +-- ProductCard.tsx (re-export)
    |   |  +-- Protected.tsx (re-export)
    |   |  +-- lib/
    |   |     +-- api.ts (re-export)
    |   +-- cart/page.tsx
    |   +-- wishlist/page.tsx
    |   +-- checkout/page.tsx
    |   +-- orders/page.tsx
    |   +-- products/[id]/page.tsx
    |   +-- seller/page.tsx
    |   +-- admin/page.tsx
    +-- public/
        +-- file.svg
        +-- globe.svg
        +-- next.svg
        +-- vercel.svg
        +-- window.svg
```

---

## Active Tree Snapshot - 2026-06-23

Generated folders (`.git`, `.next`, `node_modules`, `dist`, `backend/src/generated/prisma`) are omitted.

```text
Current-Bazar/
+-- backend/
|   +-- package.json
|   +-- prisma.config.ts
|   +-- tsconfig.json
|   +-- prisma/
|   |   +-- schema.prisma
|   |   +-- seed.ts
|   |   +-- migrations/
|   +-- src/
|       +-- app.ts
|       +-- server.ts
|       +-- config/env.ts
|       +-- lib/prisma.ts
|       +-- lib/socket.ts
|       +-- middleware/auth.middleware.ts
|       +-- middleware/error.middleware.ts
|       +-- middleware/validate.middleware.ts
|       +-- routes/admin.routes.ts
|       +-- routes/auth.routes.ts
|       +-- routes/cart.routes.ts
|       +-- routes/category.routes.ts
|       +-- routes/order.routes.ts
|       +-- routes/product.routes.ts
|       +-- routes/review.routes.ts
|       +-- routes/seller.routes.ts
|       +-- routes/wishlist.routes.ts
|       +-- types/express.d.ts
|       +-- utils/api-error.ts
|       +-- utils/async-handler.ts
+-- frontend-new/
|   +-- package.json
|   +-- next.config.ts
|   +-- tsconfig.json
|   +-- app/
|   |   +-- layout.tsx
|   |   +-- page.tsx
|   |   +-- globals.css
|   |   +-- admin/page.tsx
|   |   +-- cart/page.tsx
|   |   +-- checkout/page.tsx
|   |   +-- login/page.tsx
|   |   +-- orders/page.tsx
|   |   +-- products/[id]/page.tsx
|   |   +-- register/page.tsx
|   |   +-- seller/page.tsx
|   |   +-- wishlist/page.tsx
|   +-- components/
|   |   +-- AppShell.tsx
|   |   +-- AuthProvider.tsx
|   |   +-- LoadingSpinner.tsx
|   |   +-- Navbar.tsx
|   |   +-- ProductCard.tsx
|   |   +-- Protected.tsx
|   +-- lib/api.ts
+-- PROJECT_STATUS.md
+-- NEXT_STEPS.md
+-- CHANGELOG.md
+-- FILE_TREE.md
```
