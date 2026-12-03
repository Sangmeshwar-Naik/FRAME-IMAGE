# FRAME — Private Image Library & Photography Portfolio

A full-stack starter for a private photography library with editorial-style galleries.

## Stack
- Client: React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide
- Server: Express, TypeScript, Mongoose, Zod
- Storage: Cloudinary authenticated assets
- Auth: bcrypt + JWT in HTTP-only cookies

## Requirements
- Node.js 20.19+ (or 22.12+)
- MongoDB Atlas database
- Cloudinary account

## 1. Configure environment variables

Create `server/.env` from `server/.env.example`:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://...
JWT_SECRET=replace-with-a-long-random-secret
COOKIE_NAME=frame_session
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
MAX_UPLOAD_MB=15
```

Never put Cloudinary API secrets or JWT secrets in the client.

## 2. Run the backend

```bash
cd server
npm install
npm run dev
```

The API runs at `http://localhost:5000`.

## 3. Run the frontend

In another terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## 4. Create your account

Open the app and register. The starter intentionally does not include an open registration approval flow; use it as a single-owner private workspace. For a production launch, disable public registration after creating your owner account, or add an invite-only registration policy.

## 5. Cloudinary privacy

Uploads use `type: "authenticated"`. Both originals and derived transformations require signed delivery. The backend stores `public_id`, `asset_id`, dimensions and metadata; it does not store image binaries in MongoDB.

The API returns short-lived signed delivery URLs only after verifying the authenticated user owns the asset. For even stricter access requirements, configure Cloudinary access controls and verify your account's delivery settings before storing sensitive material.

## 6. Production deployment

### Backend (Render)
- Create a new Web Service from the repository.
- Root directory: `server`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add all variables from `server/.env.example`.
- Set `CLIENT_URL` to your Vercel frontend URL.
- Set `NODE_ENV=production`.

### Frontend (Vercel)
- Import the repository.
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_API_URL=https://YOUR-API.onrender.com/api`.
- Add a rewrite for SPA routing if needed (see `client/vercel.json`).

### Cookie / CORS
For separate Vercel and Render domains, the backend uses `SameSite=None; Secure` in production and credentialed CORS. Use HTTPS on both domains. For a custom domain on the same registrable domain, consider a stricter cookie policy.

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/images`
- `POST /api/images/upload`
- `GET /api/images/:id`
- `PATCH /api/images/:id`
- `DELETE /api/images/:id`
- `GET /api/collections`
- `POST /api/collections`
- `PATCH /api/collections/:id`
- `DELETE /api/collections/:id`

## Production hardening checklist
- Add email verification and password reset.
- Add invite-only registration / owner bootstrap.
- Add CSRF protection or strict origin validation for cookie-authenticated mutations.
- Add malware scanning if accepting untrusted files.
- Add audit logs, backups, monitoring and alerting.
- Configure Cloudinary authenticated delivery and strict transformations in the Cloudinary console.
- Add pagination, quotas and storage usage enforcement.
- Add tests for authorization boundaries and upload/delete failure cases.
- Set a strong unique `JWT_SECRET`; rotate it if exposed.
