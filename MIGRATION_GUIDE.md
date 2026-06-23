# Migration Guide

This guide captures the current architecture and the environment-specific configuration that should be preserved when moving this project to a new machine or account.

## 1. Environment-specific configuration to back up manually

The following values are not stored in source control and should be copied from the existing environment before migrating:

### Backend (.env or equivalent shell environment)
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (optional, defaults to `7d`)
- `CLIENT_URL`
- `PORT`
- `REDIS_URL` (optional, used if Redis is enabled)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Frontend
- `NEXT_PUBLIC_API_URL` (optional, defaults to `http://localhost:5000`)

### Local machine / service account notes
- Local database instance or hosted PostgreSQL connection details
- Cloudinary account credentials
- Any local Redis instance or hosted Redis endpoint
- Existing auth token storage behavior (`current_bazar_token` in localStorage)

## 2. Current architecture summary

### Role-based access
- Authentication is handled through JWT-based auth routes in the backend.
- The frontend uses a shared auth context and role-aware checks.
- Seller and admin access is enforced with role checks in the UI and API flows.

### Axios interceptor
- The shared client in `frontend-new/lib/api.ts` attaches the bearer token for API requests.
- The interceptor also emits a toast event on API failures.
- This keeps authentication and error handling centralized across the app.

### Image optimization
- Product and gallery images use Next.js `Image` components instead of raw `<img>` tags.
- Remote image patterns are configured in `frontend-new/next.config.ts` for local and placeholder hosts.

### Socket setup
- The app shell connects to the backend socket server when a user is authenticated.
- Notifications and order update events are listened for centrally and displayed as toasts.
- Socket lifecycle is cleaned up on unmount to avoid duplicate connections.

## 3. Dependency verification

The current package manifests were checked and include the required dependencies for the existing app structure:

### Backend dependencies
- `express`, `cors`, `jsonwebtoken`, `dotenv`, `prisma`, `socket.io`, `cloudinary`, `multer`, `redis`, `zod`

### Frontend dependencies
- `next`, `react`, `react-dom`, `axios`, `socket.io-client`

### Install steps on a new account
```bash
cd backend
npm install

cd ../frontend-new
npm install
```

## 4. Suggested restore checklist
1. Restore backend environment variables.
2. Restore database connection and run Prisma migrations.
3. Restore Cloudinary credentials.
4. Restore frontend `NEXT_PUBLIC_API_URL` if needed.
5. Run backend and frontend installs and start the services.
