# Legacy CMS deployment

This repository is an earlier portfolio/CMS; the current portfolio is separate.

The Vite frontend is built into `dist/public`. Requests under `/api` go to the Node function in `api/index.ts`, and existing static files are served before the SPA fallback. The function does not bind a port.

## Vercel settings

- Root directory: repository root. Framework: Vite. Node.js: 22.x.
- Install: `npm ci`. Build: `npm run vercel-build`. Output: `dist/public`.
- Set `DATABASE_URL` (Neon PostgreSQL) and a newly generated `SESSION_SECRET` in the Vercel project's environment variables. Use a dedicated database or credentials; never commit secrets.
- Leave `ADMIN_PASSWORD` unset by default. Enable only with a unique high-entropy password after a full security review and verification of the sessions table. Rotate old credentials, invalidate old sessions and review access logs.
- Verify the database schema against a development database before applying any migration to production. Do not automatically seed or reset an existing database.

Verify the deployment logs, frontend deep links, `/api/health` (function initialization only, not database connectivity), public content API, and unauthorized admin requests. Test database access and sessions separately. GitHub CI does not prove live Vercel or database connectivity.
