# Architecture

ARL is a standalone Next.js creator-social application. PostgreSQL stores structured application data. Media binaries are kept in a separate GitHub repository; the application database stores object metadata and URLs only.

## Request path

1. Browser renders the Bento dashboard.
2. Next.js route handlers validate request payloads.
3. Creator-only operations verify an HMAC-signed HttpOnly session cookie.
4. Posts, profiles, and media metadata are persisted in PostgreSQL.
5. Binary media objects are committed to the configured media repository.

## Security boundaries

- Secrets are read only from server environment variables.
- Creator session cookies are HttpOnly, SameSite=Lax, and signed.
- Upload validation checks MIME, size, and file signatures.
- PostgreSQL access is server-side; direct anon/authenticated role access is revoked by schema policy.
- Uploaded content is untrusted and should be served with safe content headers.

## Domain boundaries

The ARL repository is not the legacy personal code library. There is no implicit shared database, account system, or cross-project data access.
