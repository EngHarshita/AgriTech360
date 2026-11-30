# Role-Based Panel Separation, Authentication & Database Mode

## 1. Separated Farmer and Admin Panels

AgriTech360 enforces strict separation between the **Farmer/User Panel** and the **Admin Panel** at the routing, layout, and API layers:

| Aspect | Farmer / User Panel | Admin Panel |
| :--- | :--- | :--- |
| **Layout** | `UserLayout` (Agrarian green `#0B6B53` theme) | `AdminLayout` (Dark slate/rose governance theme) |
| **Login Route** | `/login` (Farmer Sign In & Farmer Demo only) | `/admin/login` (Admin Sign In & Admin Demo only) |
| **Registration** | `/register` (Locked to `farmer` role) | Disabled publicly |
| **Protected Routes** | `/dashboard`, `/crops`, `/weather`, `/mandi-prices`, `/schemes`, `/farm-management`, `/profile` | `/admin/dashboard`, `/admin/users`, `/admin/crops`, `/admin/mandi`, `/admin/schemes`, `/admin/alerts`, `/admin/analytics` |
| **Wrong-Role Access** | Redirected to `/unauthorized` | Redirected to `/unauthorized` |

- No panel switcher or cross-panel navigation links exist between `UserLayout` and `AdminLayout`, or between `/login` and `/admin/login`.
- `ProtectedRoute` enforces `allowedRoles.includes(userRole)` strictly without superuser bypasses.

---

## 2. Authentication & Role-Based Access Control (RBAC)

- **JWT Authentication**: Express middleware `authenticateJWT` validates `Authorization: Bearer <token>`.
- **Backend RBAC**: `server/src/routes/adminRoutes.ts` applies `router.use(authenticateJWT, authorizeRoles('admin'))` to all `/api/v1/admin/*` routes. Requests from `farmer` or `buyer` tokens return **HTTP 403 Forbidden**; unauthenticated requests return **HTTP 401 Unauthorized**.
- **Public Registration Guard**: `server/src/services/authService.ts` and validation middleware reject any public `/api/v1/auth/register` request attempting `role: 'admin'`.

---

## 3. Development-Only Demo Auth & Deferred MongoDB Mode

### Current Database Limitation
MongoDB Atlas integration is currently **deferred** due to Atlas network/IP allowlist access restrictions in this environment (`GET /api/v1/health` reports `status: "degraded"` and `database.status: "disconnected"`). While disconnected:
- Data feeds (Mandi prices, Government schemes, Admin overview/user registry) operate using **development/in-memory fallback datasets**.
- **No database persistence** is claimed across server restarts in this mode.

### Offline Authentication Security
- Normal login requests (`POST /api/v1/auth/login`) **never** accept arbitrary credentials when MongoDB is disconnected — they return **HTTP 503 Service Unavailable**.
- When MongoDB is connected, invalid passwords return **HTTP 401 Unauthorized** via `bcrypt` verification.
- Demo login is **development-only** (`NODE_ENV !== 'production'` and `ENABLE_DEMO_AUTH=true` in `server/.env`) and restricted to exact predefined demo accounts with password `demo`:
  - **Farmer Demo**: `rajesh.sharma@agritech360.in` (or `rajesh.sharma@agritech.in`) / `demo`
  - **Admin Demo**: `admin@agritech360.internal` / `demo`
- In `NODE_ENV=production`, demo authentication is strictly disabled regardless of `ENABLE_DEMO_AUTH`.
