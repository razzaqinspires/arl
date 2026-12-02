# Data model

- `profiles`: creator profile and identity metadata.
- `posts`: text, category, visibility, ownership, and publication timestamp.
- `media_assets`: MIME, size, checksum, storage object path, and public URL.
- `reactions` / `comments`: engagement records tied to posts and profiles.
- `follows`: directed creator relationships.
- `stories`: ephemeral creator media metadata.
- `conversations` / `messages`: direct-message schema foundation.
- `notifications`: activity records for creators.

The schema is a foundation. A table existing does not imply the corresponding UI/API is enabled in release 0.1.0.
