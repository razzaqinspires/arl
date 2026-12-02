# Operations

## Runtime

- Node.js 22.16+
- npm 10+
- Next.js 16
- PostgreSQL 15+

## Required environment

See `.env.example`. Set `DATABASE_URL`, `ARL_ADMIN_USERNAME`, `ARL_ADMIN_PASSWORD`, and `ARL_SESSION_SECRET`. Media upload additionally needs a separate media repository, a narrowly scoped GitHub token, branch, and public base URL.

## Local checks

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

## Database rollout

Apply `db/schema.sql` to a dedicated ARL database. Back up the database before schema changes. Never put production credentials or database dumps in Git.

## Deployment

Vercel project is linked to this GitHub repository. Configure environment variables before enabling publishing or upload features. Deploy preview first and verify session, feed, and object storage.
