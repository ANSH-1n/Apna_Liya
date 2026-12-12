# Blog publishing setup

The blog uses the existing MongoDB database and administrator session. It stores article text and Cloudinary image URLs in MongoDB; image files themselves are stored in Cloudinary.

## Required production environment variables

Set these in the hosting provider's server-side environment settings (Production and Preview as needed):

- `MONGODB_URI` — existing MongoDB connection string.
- `ADMIN_PASSWORD` — existing admin login password.
- `cloudinary_cloud_name` — Cloudinary cloud name.
- `cloudinary_api_key` — Cloudinary API key.
- `cloudinary_api_secret` — Cloudinary API secret. Keep this server-only; do not prefix it with `NEXT_PUBLIC_`.
- `CRON_SECRET` — a long random secret used to authenticate the scheduled publishing endpoint. Vercel sends this as a Bearer token to configured cron jobs.

Use Node.js 22.12 or newer for the production build and runtime.

Create a Cloudinary account if the project does not already have one, then copy the cloud name and API credentials from its dashboard. The app signs uploads on the server and accepts JPG, PNG, WebP, and AVIF images up to 4 MB. Uploaded media is stored in the `SniperCoders` Cloudinary folder. Article records are saved in MongoDB with their Cloudinary URLs; the API secret is only read by the server.

## Scheduled publishing

`vercel.json` configures `/api/cron/publish-scheduled` to run every minute. Configure `CRON_SECRET` in Vercel before deploying. Minute-level cron frequency requires a Vercel plan that supports it; Hobby schedules run only once per day, so scheduled posts would not publish close to their requested time on that plan. Deploying the cron configuration to another host requires an equivalent authenticated scheduler that sends `Authorization: Bearer <CRON_SECRET>` to the same endpoint.

## Admin use

1. Sign in at `/snipercoders/admin` with the existing admin password.
2. Open **Blogs / Articles**, then **New article**.
3. Add a title, excerpt, category, article body, and a featured image. The editor toolbar supports headings, lists, links, images and captions, tables, quotes, and code blocks.
4. Add search and social metadata in **Search engine settings**. Empty SEO fields fall back to the title, excerpt, and featured image.
5. Choose **Save draft**, **Publish**, or set a future local date and time and choose **Schedule article**.
6. Preview drafts using the private preview link. Only published articles appear at `/blog/[slug]` and in the sitemap.

Article HTML is sanitized on the server before storage and again before rendering. Upload credentials and database credentials are never sent to the browser.
