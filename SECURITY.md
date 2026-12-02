# Security Policy

## Supported versions

The current development line is 0.1.x.

## Reporting a vulnerability

Do not publish exploit details in a public issue. Contact the repository owner privately through GitHub.

## Deployment requirements

- Set a high-entropy `ARL_SESSION_SECRET`.
- Use a unique, strong `ARL_ADMIN_PASSWORD`; never use the example value.
- Keep database and media tokens in platform environment variables.
- Restrict media tokens to the dedicated media repository and minimum Contents permissions.
- Apply the SQL schema to a dedicated database.
- Keep database access server-side and retain row-level security.
- Review dependency updates before production releases.

## Upload controls

Uploads use an allowlist of image, video, and audio MIME types, enforce a 4 MB per-file limit, and perform basic signature checks. Treat uploaded files and captions as untrusted content.
