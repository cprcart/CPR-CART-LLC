# CPR Cart LLC

Next.js site for CPR Cart LLC, hosted on Netlify: a homepage, a public posts page, and owner-only publishing.

- **Posts** are stored in Netlify Database. The schema is in `db/schema.ts`; after changing it, run
  `npx drizzle-kit generate --name <change>`. Netlify applies migrations on deploy.
- **Publishing** is limited to the confirmed Netlify Identity account in `OWNER_EMAIL` (`lib/site.ts`).
  Sign in at `/admin`.
- **Contact details** are in `lib/site.ts`; courses are in `app/page.tsx`.

Run locally with `netlify dev`, then `env -u NETLIFY_DB_URL netlify db migrations apply` for the local database.
Identity does not run locally.
