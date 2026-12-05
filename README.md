# SELF — historical portfolio and CMS

> **Superseded:** The current portfolio is [arhamaqeel.vercel.app](https://arhamaqeel.vercel.app/). This repository is an earlier React, Express and PostgreSQL CMS prototype, retained as historical work. Deployment configuration is maintained; production use still requires a full security and database review.

## Architecture

React and TypeScript frontend, Express API, PostgreSQL persistence via Drizzle, Passport session authentication. The public portfolio reads projects and profile content; the legacy CMS provides admin editing.

## Local development

Use Node.js 22, an isolated development database and a local environment file.

```bash
npm ci
cp .env.example .env
npm run db:push
npm run dev
```

Configure DATABASE_URL and a random SESSION_SECRET in .env. Do not use production data. Admin access is disabled unless ADMIN_PASSWORD is configured with at least 16 characters. Generate a unique high-entropy value with a password manager. The old default and legacy session identity were removed.

## Security note

Prior revisions had a documented fallback admin credential and logged response bodies. The latest targeted hardening removes those behaviors, rejects the retired admin identity, fixes the current-user route and avoids returning raw server errors. This is not a full security audit. Disable any obsolete deployed instance, rotate credentials/session secrets, revoke historical sessions, and inspect historical access logs before reuse. Existing deployments and Git history are not changed or purged by a README revision.

The active portfolio is separate and unaffected by these code changes. See [Vercel deployment](VERCEL_DEPLOYMENT.md) for configuration and verification.
