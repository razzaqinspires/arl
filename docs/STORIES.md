# ARL Stories — 24-hour publishing

## Current flow

1. Creator chooses one JPG, PNG, or WebP image (maximum 4 MB).
2. The file is uploaded through the existing authenticated media staging endpoint.
3. `POST /api/stories` consumes the staged media ID, creates a story record and updates the story index in one Git Data API commit.
4. Each record includes `created_at` and `expires_at`, with a 24-hour lifetime.
5. `GET /api/stories` reads the index and returns only records whose expiry timestamp is still in the future.
6. The client renders the horizontal Stories strip and a full-screen viewer with a timed progress bar.

## Storage

- Story JSON: `stories/YYYY/MM/{storyId}/story.json`
- Index: `index/stories.json`
- Media object: existing `media/YYYY/MM/{mediaId}.{ext}` storage path

## Endpoints

- `GET /api/stories`: unexpired stories only.
- `POST /api/stories`: requires authenticated creator session and a staged image ID.

## UI behavior

- Story create action opens a picker and preview/composer.
- Viewer displays media, creator identity, caption, timestamp and progress.
- Stories are refreshed from the server after successful publication.
- Expired stories stop appearing when the server list is refreshed.

## Current limitations

- Story reaction buttons and reply input are visual/local interactions; they are not stored in a multi-user messaging system.
- Story source media is retained in the public GitHub database after the 24-hour visibility expiry. Expiry filters the index/list response but does not delete the raw object.
- Story content and images stored in `arl-database` are public. Do not upload private content.
- This release is single-creator only.
