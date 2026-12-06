# Sahulat Backend

Standalone Express API and Socket.IO server for Sahulat. The backend lives in this directory and does not change or serve the React/Vite frontend.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite] -->|REST + JWT| API[Express MVC API]
  UI <-->|JWT Socket.IO| SOCKET[Realtime server]
  API --> DB[(MongoDB / Mongoose)]
  SOCKET --> DB
  API -->|authenticated documents| CLOUD[Cloudinary]
```

## Requirements

- Node.js 20 or newer
- MongoDB (local or hosted)
- Cloudinary account credentials for provider document uploads

## Install and configure

From the project root:

```powershell
cd server
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `MONGODB_URI`, a unique random `JWT_SECRET`, and a private `ADMIN_INVITE_CODE` in `.env`. Cloudinary credentials are required for provider document uploads. Never commit `.env`.

Generate secrets locally in PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use separate generated values for `JWT_SECRET` and `ADMIN_INVITE_CODE`. The current local invite code can be viewed with:

```powershell
Get-Content .env | Select-String '^ADMIN_INVITE_CODE='
```

## Run

```powershell
npm run dev
# or
npm start
```

Run the frontend from the project root in a second terminal:

```powershell
cd client
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
npm run dev
```

`client/.env.example` points the frontend at `http://localhost:5000/api` and sets `VITE_USE_MOCK=false`. Keep `client/.env` uncommitted. The existing mock UI remains available by setting `VITE_USE_MOCK=true`.

The API listens on port `5000` by default. Configure `CLIENT_URLS` as a comma-separated list of allowed frontend origins (for local Vite and the deployed client, use `http://localhost:5173,https://client-three-pi-14.vercel.app`). In Vercel, add the deployed client origin to the backend project's `CLIENT_URLS` environment variable and redeploy.

## Health check

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

The response includes the API status and the current Mongoose connection status. The API remains available for health checks if MongoDB is temporarily unreachable; the connection failure is logged and MongoDB-dependent routes should not be used until it is connected.

## Demo accounts

For local development only, set `SEED_PASSWORD` in `.env` to a password with at least 12 characters, then run:

```powershell
npm run seed:demo
```

The script refuses to run in production and creates `customer@example.test`, `provider@example.test`, and `admin@example.test` if they do not already exist. These users share the configured seed password. The provider account still needs to submit documents and be verified before it can list services. Do not use demo accounts in a real deployment.

## Authentication and roles

- `POST /api/auth/register` creates a customer or provider account; public registration cannot assign the admin role.
- `POST /api/auth/login` returns a signed JWT.
- `GET /api/auth/me` returns the authenticated user.
- `POST /api/auth/admin-signup` creates an admin only with the configured invite code. It is rate-limited to five attempts per 15 minutes.

Send protected requests with `Authorization: Bearer <token>`. Admin signup JSON:

```json
{
  "name": "Sahulat Admin",
  "email": "admin@example.test",
  "password": "replace-with-a-long-password",
  "inviteCode": "the-value-from-ADMIN_INVITE_CODE"
}
```

## API overview

| Area | Routes |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin-signup`, `GET /api/auth/me` |
| Providers | `POST /api/providers/application` (multipart field `documents`), `GET /api/providers/me`, `GET /api/providers`, `GET /api/providers/:providerId/availability`, `PUT /api/providers/me/availability` |
| Provider admin | `GET /api/providers/admin/applications?status=pending`, `PATCH /api/providers/admin/applications/:id` with `{"status":"verified"}` or `{"status":"rejected","note":"..."}` |
| Services | `GET /api/services`, `GET /api/services/:id`, verified-provider `POST /api/services`, `PATCH /api/services/:id`, `PATCH /api/services/:id/active` |
| Bookings | Customer `POST /api/bookings`, authenticated `GET /api/bookings` and `GET /api/bookings/:id`, provider/admin `PATCH /api/bookings/:id/status`, customer `POST /api/bookings/:id/cancel` |
| Wallet | `GET /api/wallet`, development-only `POST /api/wallet/demo-credit`, customer `POST /api/wallet/pay/:bookingId`, `GET /api/wallet/receipts/:bookingId` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` |
| Reviews | `POST /api/reviews/bookings/:bookingId`, `GET /api/reviews/providers/:providerId` |
| Contact | Rate-limited `POST /api/contact` |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/bookings`, `GET /api/admin/customers`, `GET /api/admin/reports/bookings.csv`, `GET /api/admin/services`, `PATCH /api/admin/services/:id/active` |

Booking creation requires a verified provider's active service and an availability slot. Dates and times are interpreted as UTC (`YYYY-MM-DD` and `HH:mm`). Slot reservations use a unique database index to prevent concurrent double-booking. Booking statuses are `Requested`, `Accepted`, `On the way`, `In Progress`, `Completed`, and `Cancelled`; status history is appended by the API and has no edit endpoint.

Wallet operations are simulated and denominated in whole PKR. Every payment requires an `Idempotency-Key` header. Demo credit is disabled when `NODE_ENV=production`; it is not a real payment gateway. The wallet ledger update is atomic within one MongoDB wallet document. For real money, replace it with a payment provider and transaction/reconciliation design.

## Socket.IO

Connect using the login JWT in Socket.IO `auth: { token }`. Sockets join only their own user room. To subscribe to a booking's live updates, emit `booking:watch` with a booking ID and acknowledgement callback; the server checks customer/provider ownership before joining. Events include `booking:status` and `notification:new`. Admins can join the admin room.

## Uploads and security

Provider documents accept JPG, PNG, WEBP, or PDF files up to 5 MB each (maximum five files). They are uploaded to Cloudinary as authenticated assets; admin application responses contain signed delivery URLs. Role checks and record ownership are enforced server-side. Auth endpoints are rate limited, request bodies are size limited, and errors use a centralized handler.

## Tests and API collection

```powershell
npm test
```

Import `postman_collection.json` into Postman. Set its `baseUrl`, use the demo accounts or register users, and set `adminInviteCode` for admin signup. Protected requests use the collection `token` variable.

## Layout

- `config/`: environment, MongoDB, and Cloudinary setup.
- `controllers/`, `models/`, `routes/`, `services/`: MVC and business-logic locations for API features.
- `middleware/`: request upload handling, not-found handling, and centralized errors.
- `utils/`: shared async and application-error helpers.
- `sockets/`: Socket.IO server initialization.
- `uploads/`: local upload staging directory (ignored by Git).
- `tests/`: API tests.
- `seeds/`: seed data scripts.

This backend implements the mandatory API workflows and selected stretch goals (availability conflict prevention, rating aggregation, and CSV export). The supplied synthetic CSV/XLSX data pack is not automatically imported; production/deployment setup, real payment processing, email/SMS delivery, and PDF export are also outside this backend implementation. MongoDB must be reachable and Cloudinary credentials configured to exercise persistence and document uploads end to end.
