# Database setup

ARL uses a dedicated PostgreSQL 15+ database. Do not reuse the legacy library database unless a separate database/schema boundary has been explicitly provisioned and reviewed.

Apply `db/schema.sql` using a privileged migration connection. The schema defines profiles, posts, media assets, reactions, comments, follows, stories, conversations, messages, and notifications.

Application queries execute server-side with `DATABASE_URL`. Row-level security is enabled and direct access for Supabase `anon` and `authenticated` roles is revoked. The first release has one configured creator identity; multi-member support requires an explicit authentication and ownership model.

Take a backup before migration changes. Keep credentials out of source control.
