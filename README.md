# ARL — Arifi Razzaq Library

**Version 0.1.1** · Next.js 16 · React 19 · TypeScript · GitHub file-backed storage

ARL is a creator-led social platform and personal media archive for visual work, writing, audio, video, and process stories. The application and its content repository are intentionally separate:

- App source: https://github.com/razzaqinspires/arl
- File database: https://github.com/razzaqinspires/arl-database

## Storage architecture

ARL does not use Supabase or PostgreSQL. Every published post and media object is committed to the dedicated `arl-database` GitHub repository.

- Post documents: `posts/YYYY/MM/{postId}/post.json`
- Media objects: `media/YYYY/MM/{mediaId}.{ext}`
- Feed index: `index/posts.json`
- Staged upload manifests: `staged-media/{mediaId}.json` (removed after publication)

Publication writes post metadata and the feed index in a Git Data API commit. Media bytes are committed separately when uploaded; the published post then references those stored objects. Concurrent index changes use a non-force branch update with bounded conflict retries.

## Quick start

Requirements: Node.js 22.16+ and npm 10+.

```bash
cp .env.example .env
npm install
npm run dev
```

## Required environment

Set these values in Vercel; never commit the token:

- `ARL_DATABASE_REPOSITORY=razzaqinspires/arl-database`
- `ARL_DATABASE_BRANCH=main`
- `ARL_DATABASE_TOKEN`: GitHub fine-grained personal access token restricted to the `arl-database` repository, with Contents read/write.
- `ARL_ADMIN_PASSWORD`: unique creator password, at least 20 characters.
- `ARL_SESSION_SECRET`: high-entropy secret, at least 32 characters.

The GitHub token is used only in server-side route handlers. Do not expose it through `NEXT_PUBLIC_*` variables or commit it to source control.

## Publish flow

1. Creator signs in using the server-verified password.
2. Upload endpoint validates MIME type, signature, and a 4 MB per-file limit, then writes the media object and a temporary manifest to GitHub.
3. Post endpoint reads the staged manifests, creates `post.json`, updates `index/posts.json`, removes the temporary manifests, and advances the repository branch.
4. Feed reads the index and corresponding post documents from GitHub.

Maximum six media files per post. The early MVP is optimized for a single creator and low write volume; GitHub is file-backed persistence, not a transactional high-throughput database.

## Security and visibility

The database repository is currently public. All media and post documents stored there are publicly accessible by design. Do not store private drafts, passwords, private messages, access tokens, or sensitive personal information in it. To keep data private, change the database repository visibility to Private and retain the server-side token for read and write access.

## Quality checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Storage operations](docs/OPERATIONS.md)
- [Data model](docs/DATA_MODEL.md)
- [GitHub handoff](docs/GITHUB_HANDOFF.md)
- [Security policy](SECURITY.md)

© Arifi Razzaq. All rights reserved.
