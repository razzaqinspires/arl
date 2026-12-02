# Operations

## Runtime

- Node.js 22.16+
- npm 10+
- Next.js 16
- Vercel project: `arl`
- Storage repository: `razzaqinspires/arl-database`

## Vercel environment variables

Set for Production, Preview, and Development:

- `ARL_DATABASE_REPOSITORY` = `razzaqinspires/arl-database`
- `ARL_DATABASE_BRANCH` = `main`
- `ARL_DATABASE_TOKEN` = fine-grained GitHub token scoped to `arl-database`, Contents read/write
- `ARL_ADMIN_PASSWORD` = unique creator password, minimum 20 characters
- `ARL_SESSION_SECRET` = high-entropy secret, minimum 32 characters

Secrets must be stored as encrypted/sensitive Vercel environment variables. Never put them in source control.

## Local checks

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run build
```

## Publish reliability

Media objects are uploaded and committed first. Each media object has a staging manifest. Publishing then writes the post and feed index together in one Git Data API commit, and deletes staging manifests. If post publishing fails, the media remains staged and can be retried; orphan cleanup can be run later.

## Rate limits and concurrency

Use bounded exponential backoff for GitHub rate limits and non-force branch updates for index concurrency. Avoid force-push. Keep feed reads bounded and do not fetch media bytes during feed rendering.

## Privacy

The database repository is public at present. Stored posts and media can be viewed by anyone. Do not write private drafts or secrets to it. Change repository visibility to Private before using it for non-public content.
