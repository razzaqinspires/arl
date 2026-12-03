# Changelog

## 0.2.2 — 2026-12-03

- Restricted My Canvas to visual assets from the creator's own published posts.
- Corrected follower/following counter arithmetic; local follows affect only the following count.
- Added initials fallback for failed gallery images instead of leaving empty image tiles.
- Added Escape-key dismissal for Profile Studio, cover picker, edit dialog, and lightbox.
- Improved keyboard focus visibility and disabled-state affordances in Profile Studio.


## 0.2.1 — 2026-12-03

- Synced saved profile cover themes and custom cover art across the sidebar card and legacy profile view.
- Removed hard-coded creator identity from the legacy profile surface; it now reads the persisted Profile Studio record.
- Replaced clickable role-based name containers with native buttons and explicit keyboard focus styling.
- Updated package and documentation version metadata.

## 0.2.0 — 2026-12-02

### Brand and UI
- Created ARL SVG primary mark, wordmark, Founder badge, community emblem, browser/app icon, and shared vector action-icon sprite.
- Connected the ARL wordmark and community emblem to the actual application shell.
- Added an expanded responsive discovery rail: Trending Signals, Active Nodes, Community Spaces, and Media Vault.
- Added vector icons to post actions and mobile navigation.

### Profile Studio
- Added reusable Profile Studio with a cover banner, four cover presets, custom cover upload, and avatar upload.
- Added edit form for display name, username, biography, role, location, and website.
- Added Posts & Activity, Gallery & My Canvas, and Followers & Connections tabs.
- Added profile impact, post, follower, following, and gallery counters.
- Added server-side profile read/update API and validated profile image upload API.
- Persisted profile metadata and image assets to the GitHub content database.

### Stories and feed
- Added story composer, media upload, full-screen viewer, progress bar, reactions/reply controls, and expiry metadata.
- Added story persistence endpoints and 24-hour visibility filtering.
- Added bookmark view and share controls to feed cards.
- Added local persistence for resonance, bookmarks, reposts, and discussion drafts in the current browser.
- Ensured new posts and stories use the saved creator display name and handle.
- Updated README and detailed product/brand/profile documentation.

### Explicit feature boundaries
- Follow/reaction/bookmark controls remain browser-local; shared multi-user social graph is not included yet.
- Story reaction and reply controls are not yet connected to a shared messaging endpoint.
- Trending and Active Nodes are labelled preview surfaces; community rooms are not yet backed by chat/membership services.
- Followers-only and Circle audiences remain unavailable while the GitHub content database is public.

## 0.1.1 — 2026-12-02

- Stabilized the creator dashboard, server-side authentication, media validation/upload, and GitHub-backed post publishing.

## 0.1.0 — 2026-12-02

- Initial ARL creator-social platform release.
- Creator profile, feed, topics, studio, and media vault.
- Initial operations, architecture, and data-model documentation.
