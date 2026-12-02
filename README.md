# ARL — Arifi Razzaq Library

**Version 0.1.0** · Next.js 16 · React 19 · TypeScript · PostgreSQL / Supabase

ARL is a creator-led social platform and personal media archive for visual work, writing, audio, video, and process stories. This is a standalone application repository; it does not modify or share a database with the legacy `arifi-razzaq-library` repository.

## Release 0.1.0

- Responsive KINETIC Bento-inspired creator dashboard, profile, feed, topic radar, studio, and media vault.
- Search posts by caption, category, or creator identity.
- Database-backed public feed and creator gallery.
- Password-based creator session using a signed HttpOnly cookie.
- Image, video, and audio upload flow with local previews and up to six attachments per post.
- MIME allowlist, 4 MB per-file limit, and basic file-signature validation.
- Server-side APIs for media upload and post publication.
- Dedicated PostgreSQL schema for profiles, posts, media metadata, reactions, comments, follows, stories, conversations, messages, and notifications.
- GitHub Actions quality workflow for tests, TypeScript, lint, and production build.

## Architecture

```mermaid
flowchart LR
  V[Visitor / Creator] --> UI[Next.js ARL UI]
  UI --> API[Node.js API routes]
  API --> AUTH[Creator session · HMAC cookie]
  API --> DB[(ARL PostgreSQL)]
  API --> OBJ[GitHub media object repository]
  DB --> META[Media metadata · Posts · Social graph]
  OBJ --> BIN[Image · Video · Audio bytes]
```

PostgreSQL stores metadata, not media binaries. Media objects are stored in a separate repository configured via `ARL_MEDIA_REPOSITORY`. The source repository remains lightweight.

## Quick start

Requirements: Node.js 22.16+, npm 10+, PostgreSQL 15+.

```bash
cp .env.example .env
# Set DATABASE_URL, ARL_ADMIN_PASSWORD and ARL_SESSION_SECRET
npm install
npm run dev
```

Apply `db/schema.sql` to a dedicated ARL database before expecting live feed and publishing functionality.

## Environment and security

See `.env.example` and [docs/OPERATIONS.md](docs/OPERATIONS.md). Never commit credentials, creator passwords, signing keys, or GitHub tokens. Configure `ARL_MEDIA_TOKEN` as a fine-grained token restricted to Contents read/write on the separate media repository.

Database access is server-side. The schema enables RLS and revokes direct access from Supabase `anon` and `authenticated` roles. Multi-member access requires a verified identity model and explicit owner-scoped policies.

## Implementation status

| Capability | Status |
|---|---|
| Bento feed and profile UI | Implemented |
| Search and category filter | Implemented |
| Creator password session | Implemented |
| Image/video/audio upload | Implemented; requires media repository + token |
| Publish post to PostgreSQL | Implemented; requires ARL database schema |
| Media metadata database | Implemented |
| Stories | Schema foundation; UI placeholder |
| Follow graph | Schema foundation; no public follow API |
| Persistent reactions and comments | Schema foundation; not yet wired |
| Direct messages | Schema foundation; disabled pending member auth |
| Deployment | Vercel project linked; deployment pending source push and environment setup |

Displayed counts are database-backed. Without a configured database, the interface shows an empty/connection state rather than fabricated social metrics.

## Quality checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database setup](docs/DATABASE.md)
- [Data model](docs/DATA_MODEL.md)
- [Operations and environment](docs/OPERATIONS.md)
- [GitHub handoff](docs/GITHUB_HANDOFF.md)
- [Security policy](SECURITY.md)

## License and attribution

© Arifi Razzaq. All rights reserved. This repository does not grant a blanket license for redistribution of code, media, identity assets, or published user content. Third-party dependencies retain their own licenses.
