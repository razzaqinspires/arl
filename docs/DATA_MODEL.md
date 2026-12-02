# Data model

- `posts/YYYY/MM/{postId}/post.json`: canonical post metadata and media references.
- `media/YYYY/MM/{mediaId}.{ext}`: uploaded media bytes.
- `staged-media/{mediaId}.json`: short-lived media manifest, removed on successful publication.
- `index/posts.json`: ordered post IDs, paths, and publication timestamps.

The index is derived lookup metadata. Post JSON documents are canonical. Empty indexes/event sets are intentional; do not add fabricated activity.
