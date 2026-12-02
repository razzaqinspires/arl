# Architecture

ARL is a standalone Next.js creator-social application. The application source and the file-backed content repository are separate GitHub repositories.

## Runtime components

- Next.js App Router UI and route handlers run on Vercel.
- Creator authentication uses an HMAC-signed HttpOnly cookie.
- `lib/github-store.ts` uses GitHub REST Contents and Git Data APIs.
- `arl-database` stores post JSON, media objects, staged manifests, and feed indexes.

## Publish path

1. Creator submits media to `/api/media/upload`.
2. Server validates media type, file signature, and size, then commits the media binary and staged manifest to `arl-database`.
3. Creator submits caption, category, and media IDs to `/api/posts`.
4. Server verifies staged manifests, creates the canonical post document, updates `index/posts.json`, deletes staged manifests, and advances the database branch using a non-force ref update.
5. Feed GET reads the index and post documents.

## Credentials

`ARL_DATABASE_TOKEN`, `ARL_ADMIN_PASSWORD`, and `ARL_SESSION_SECRET` are server-only Vercel environment variables. Never expose them through client bundles or commit them. The GitHub token should be fine-grained and limited to Contents read/write on `arl-database`.

## Limits

GitHub is a file-backed content store. It is not designed for high-frequency writes, complex queries, or multi-user concurrency at scale. ARL 0.1.x is a single-creator MVP. Index writes use bounded optimistic retries; a persistent high-conflict or rate-limit condition requires backoff or a future storage redesign.

The database repository is currently public, so its contents are publicly readable. Store only content intended for public access until its visibility is changed.
