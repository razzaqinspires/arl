# ARL — Arifi Razzaq Library

**Version 0.2.2** · Next.js 16 · React 19 · TypeScript · GitHub file-backed content storage

ARL is a creator community and personal media library for visual work, writing, audio, video, and the process behind each project. The product identity is **ARL**; the public creator identity is **ARVEN** (`@arvenjiho`). This is not Aether.

- Application source: https://github.com/razzaqinspires/arl
- Content database: https://github.com/razzaqinspires/arl-database

## Release 0.2.2

- My Canvas now displays only visual assets from the creator's own published posts.
- Follower counts no longer increase when the creator follows a suggested account locally.
- Failed gallery images use the designed initials fallback instead of leaving empty tiles.
- Profile Studio, cover picker, edit dialog, and gallery lightbox can be dismissed with Escape.
- Added visible keyboard focus and disabled-state styling to profile controls.

## Release 0.2.1

- Saved cover themes and custom cover art now propagate to the sidebar identity card and the legacy profile page, with a layered theme fallback behind custom images.
- The legacy profile surface now reads the saved creator identity instead of hard-coded ARVEN copy.
- Creator names in the feed use native keyboard-accessible buttons; profile names and avatars share the Profile Studio action.

## Release 0.2.0

### Brand and visual system
- Custom SVG brand mark, wordmark, founder badge, community emblem, app icon, and shared action-icon sprite.
- Consistent 1.8–2 px SVG stroke treatment for navigation and interaction controls.
- Responsive 3-column creator workspace with mobile navigation, profile and feed surfaces.

### Profile Studio
- Profile Studio opens from creator identity and profile entry points across the interface.
- Editable display name, username, biography, role/specialization, location, website, and join date.
- Four cover presets: Aurora, Botanical, Nocturne, and Paper.
- Custom avatar and cover upload (JPEG, PNG, WebP, maximum 4 MB per image).
- Three profile tabs: Posts & Activity, Gallery & My Canvas, Followers & Connections.
- Visual gallery and image lightbox.
- Profile metadata and avatar/cover files persist to the GitHub content database through authenticated server routes.

### Feed, stories and discovery
- Post stream with topic filtering, searchable captions, creator links, media previews, resonance controls, bookmarks and sharing.
- Story composer and viewer with a progress indicator.
- Stories are published to GitHub with an `expires_at` timestamp and are hidden from the feed after 24 hours.
- Discovery rail includes Trending Signals, Active Nodes, Community Spaces, and Media Vault.
- Demo/preview metrics and suggested profiles are labelled as preview information, not real-time network analytics.

## Architecture and storage

The app source and published content remain separate repositories. The application uses Next.js server routes to read/write the GitHub content repository. No GitHub token is exposed to browser code.

- Post documents: `posts/YYYY/MM/{postId}/post.json`
- Post media: `media/YYYY/MM/{mediaId}.{ext}`
- Feed index: `index/posts.json`
- Staged uploads: `staged-media/{mediaId}.json`
- Story documents: `stories/YYYY/MM/{storyId}/story.json`
- Story index: `index/stories.json`
- Creator profile: `profiles/arvenjiho/profile.json`
- Profile images: `profiles/arvenjiho/avatar/{id}.{ext}` and `profiles/arvenjiho/cover/{id}.{ext}`

## Quick start

Requirements: Node.js 22.16+ and npm 10+.

```bash
cp .env.example .env
npm install
npm run dev
```

## Required environment

Configure these in Vercel or your host. Never commit the GitHub token.

- `ARL_DATABASE_REPOSITORY=razzaqinspires/arl-database`
- `ARL_DATABASE_BRANCH=main`
- `ARL_DATABASE_TOKEN`: GitHub fine-grained token scoped to `arl-database`, Contents read/write.
- `ARL_ADMIN_PASSWORD`: unique creator password, at least 20 characters.
- `ARL_SESSION_SECRET`: high-entropy secret, at least 32 characters.

The content repository is public in this release. Profile information, published media, posts, and story images stored there are publicly readable. Do not store private drafts, passwords, private messages, access tokens, or sensitive personal information in that repository.

## Current feature boundaries

ARL 0.2.0 is a single-creator release. Profile metadata/media, posts, post media and story records persist server-side in the GitHub database. Stories are hidden after their 24-hour expiry when the story list is read; the source media files remain in the repository for audit/retention and are not automatically deleted.

Resonance, comments, reposts, bookmarks, and follow controls are browser-local interactions in this release. They are persisted only in the current browser and are not shared across users or devices. Trending values and Active Nodes are preview surfaces, not live analytics or presence. Community Spaces are visual previews without room membership, chat, or moderation. Followers-only and Circle privacy are not available while the content database is public.

## API surface

- `GET /api/profile` — read creator profile.
- `POST /api/profile` — update profile; creator session required.
- `POST /api/profile/media` — upload avatar/cover; creator session required.
- `GET /api/stories` — list active stories (unexpired only).
- `POST /api/stories` — publish 24-hour story; creator session required.
- `POST /api/media/upload` — stage validated media for post/story publication.
- `GET /api/posts` / `POST /api/posts` — list/publish posts.

## Quality checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Product documentation

- [Detailed product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Profile Studio](docs/PROFILE_STUDIO.md)
- [Stories 24-hour lifecycle](docs/STORIES.md)
- [Brand asset inventory](docs/BRAND_ASSETS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Storage operations](docs/OPERATIONS.md)
- [Data model](docs/DATA_MODEL.md)
- [Security policy](SECURITY.md)

© Arifi Razzaq. All rights reserved.
