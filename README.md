# Resume Generator — Backend API

Node.js serverless API for **Sign up** and **Sign in**, deployed on [Vercel](https://vercel.com) with MongoDB Atlas.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api` | Health check |
| POST | `/api/auth/signup` | Create account (pending approval) |
| POST | `/api/auth/signin` | Sign in (approved users only) |
| GET | `/api/auth/me` | Current user (Bearer token, approved only) |

### Sign up

```json
POST /api/auth/signup
{
  "email": "you@example.com",
  "password": "your-password",
  "name": "Optional Name"
}
```

Returns **no token**. The account is created with `status: "pending"`.

```json
{
  "user": { "id": "...", "email": "...", "name": "...", "status": "pending" },
  "message": "Account created. An admin must approve your account before you can sign in."
}
```

### Sign in

```json
POST /api/auth/signin
{
  "email": "you@example.com",
  "password": "your-password"
}
```

Approved users receive a JWT valid for **7 days**:

```json
{
  "token": "jwt...",
  "user": { "id": "...", "email": "...", "name": "...", "status": "approved" }
}
```

Pending users receive `403` with code `NOT_APPROVED`.

## Admin approval (MongoDB)

Approve a user directly in the `resume_generate.users` collection:

```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { status: "approved", updatedAt: new Date() } }
)
```

To revoke access, set status back to `"pending"`:

```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { status: "pending", updatedAt: new Date() } }
)
```

The desktop app re-checks approval every **30 minutes** and signs out unapproved users. JWT sessions remain **7 days** for approved users.

## User document

```json
{
  "email": "user@example.com",
  "passwordHash": "bcrypt hash",
  "name": "Display name",
  "status": "pending",
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```

| `status` | Meaning |
|----------|---------|
| `pending` | Waiting for admin approval (default on signup) |
| `approved` | Can sign in and use the app |

Users without a `status` field are treated as **pending**.

## Setup

1. Copy `.env.example` to `.env` and fill in values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | Database name (`resume_generate`) |
| `JWT_SECRET` | Random string, at least 32 characters |

2. Install and run locally:

```bash
npm install
npm run dev
```

API runs at `http://localhost:3000`.

## Deploy to Vercel

1. Push the `Backend` folder to GitHub (or deploy from this directory).
2. Import the project in Vercel.
3. Set the same environment variables in **Project → Settings → Environment Variables**.
4. Deploy.

Copy the production URL into `Client/config/api.json` as `baseUrl`.

## Security

- Never commit `.env` or connection strings to git.
- Rotate your MongoDB password if it was shared in chat or logs.
- Use a strong `JWT_SECRET` in production.
