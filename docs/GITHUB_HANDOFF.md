# GitHub handoff

Repository: `razzaqinspires/arl`  
Default branch: `main`

## Release layout

The repository contains the Next.js application, API routes, PostgreSQL schema, docs, tests, and CI workflow. Media binaries are intentionally excluded and must live in a separate media object repository.

## First deployment

1. Import `razzaqinspires/arl` into Vercel.
2. Use Next.js framework detection, Node.js 22.x, and Singapore region `sin1`.
3. Add environment variables from `.env.example`.
4. Provision a dedicated PostgreSQL database and apply `db/schema.sql`.
5. Configure the separate media repository and narrowly scoped media token.
6. Deploy a preview, verify authentication and upload flow, then promote to production.

Do not commit any secrets or database dumps.
