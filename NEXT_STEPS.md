# NEXT STEPS — Prioritized by Impact

## Immediate (Blocking Deployment)

### 1. Image Upload Support
- **Why:** Sellers can't upload product images yet (only URL input)
- **Approach:** Use AWS S3 or Cloudinary for signed uploads
- **Effort:** 2-3 hours
- **Files to modify:** 
  - Backend: Add image upload route
  - Frontend: `app/seller/page.tsx` — replace URL input with file upload

### 2. Payment Gateway Integration
- **Why:** Checkout is currently mock (no real payments)
- **Approach:** Integrate Stripe or Razorpay
- **Effort:** 4-5 hours
- **Files to modify:**
  - Backend: `routes/payment.routes.ts` — add payment intent, webhook verification
  - Frontend: `app/checkout/page.tsx` — redirect to payment provider

### 3. Order Tracking & Status Flow
- **Why:** Buyers need to see order updates in real-time
- **Approach:** Implement Socket.io event emission when seller updates order status
- **Effort:** 2 hours
- **Files to modify:**
  - Backend: `server.ts` — wire Socket.io rooms
  - Frontend: `components/AppShell.tsx` — listen to order status updates

## High Priority (Feature Complete)

### 4. Email Notifications
11. Verify local Next.js build no longer emits root inference warnings.
- **Why:** Users should receive order confirmations, shipping updates
- **Approach:** Use SendGrid or Resend
- **Effort:** 2 hours
- **Files to modify:** Backend: Add email service in `lib/`, emit on order creation/status change

### 5. Search Improvements
- **Why:** Current search is basic text match
- **Approach:** Add Elasticsearch or PostgreSQL full-text search, autocomplete
- **Effort:** 3 hours
- **Files to modify:** 
  - Backend: `routes/product.routes.ts` — enhance search query
  - Frontend: `app/page.tsx` — add autocomplete dropdown

### 6. Wishlist Price Drop Alerts
- **Why:** Meesho/Flipkart feature
- **Approach:** Daily job to check wishlist prices, notify if dropped
- **Effort:** 2 hours
- **Files to modify:** Backend: Add cron job, notification service

## Medium Priority (Polish)

### 7. Seller Product Editing
- **Why:** Sellers can create but not edit products
- **Approach:** Add PATCH route, update form
- **Effort:** 1.5 hours
- **Files to modify:**
  - Backend: `routes/seller.routes.ts` — add PATCH `/api/seller/products/:id`
  - Frontend: `app/seller/page.tsx` — add edit mode

### 8. Ratings & Reviews Moderation
- **Why:** Admin should approve/reject reviews
- **Approach:** Add admin review management page
- **Effort:** 1.5 hours
- **Files to modify:**
  - Backend: `routes/admin.routes.ts` — add GET/PATCH for reviews
  - Frontend: New page `/admin/reviews`

### 9. Multi-step Checkout
- **Why:** Current checkout is simplified
- **Approach:** Add address selection, coupon entry, payment method selection
- **Effort:** 3 hours
- **Files to modify:** `app/checkout/page.tsx`, add address CRUD API

### 10. Admin Product Moderation
- **Why:** Admin should be able to approve/reject/feature products
- **Approach:** Add approval workflow in admin dashboard
- **Effort:** 2 hours

## Low Priority (Nice-to-Have)

- [ ] PWA support (offline mode)
- [ ] Multi-language i18n
- [ ] WCAG accessibility audit
- [ ] Advanced analytics charts (recharts)
- [ ] Live chat with sellers
- [ ] Mobile app (React Native)
- [ ] AI recommendations

## Deployment Path

1. **Backend → Railway**
   - Push to GitHub
   - Connect Railway, set env vars (`DATABASE_URL`, `JWT_SECRET`)
   - Deploy

2. **Frontend → Vercel**
   - Push to GitHub
   - Connect Vercel, set `NEXT_PUBLIC_API_URL`
   - Deploy

3. **Custom Domain**
   - Point DNS to Vercel/Railway
   - Configure SSL

4. **Monitoring**
   - Sentry for error tracking
   - LogRocket for user session replay

## Testing Checklist Before Launch

- [ ] Buyer: Register → Browse → Search → Add to cart → Checkout → Place order
- [ ] Seller: Register → Add product → View orders → Update status
- [ ] Admin: View analytics → Approve sellers → Moderate products → Manage orders
- [ ] Mobile responsive on all pages
- [ ] All API endpoints tested with valid/invalid inputs
- [ ] Auth token refresh on expiry
- [ ] CORS properly configured

## Estimated Timeline

- **This week:** Image upload + Email notifications
- **Next week:** Payment + Search improvements + Seller editing
- **Week 3:** Deployment prep + Testing + Documentation
- **Week 4:** Go live

Total estimated effort: **30-40 hours** to full Meesho-level feature parity.

---

## Next Steps After 2026-06-23 UI Stabilization

1. Resolve repository hygiene before deeper work:
   - Decide whether the root `package-lock.json` is needed.
   - Remove or archive accidental zero-byte/temporary files in `frontend-new` only after confirming they are not user-authored.
   - Set `turbopack.root` in `frontend-new/next.config.ts` if keeping multiple lockfiles.

2. Convert mock checkout into persisted checkout:
   - Add address CRUD API and saved-address selection.
   - Persist selected payment method on the order/payment record.
   - Replace mock payment with Razorpay/Stripe when production credentials are available.

3. Seller feature depth:
   - Add product edit mode and image replacement.
   - Add inventory low-stock alerts.
   - Add earnings report filters and export.

4. Admin feature depth:
   - Add product moderation queue.
   - Add review moderation and fake-review flags.
   - Add commission and site settings persistence.

5. Production readiness:
   - Add object storage for images.
   - Add email/SMS notification providers.
   - Add Sentry, structured logs, and CI build checks.
   - Perform browser QA for buyer, seller, and admin accounts.
