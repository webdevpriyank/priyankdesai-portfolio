# Priyank Desai — Portfolio

A dark, animated, fully dynamic portfolio and blog built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion and Prisma. All content (profile, experience, skills, projects, contact messages and blog posts) is stored in MySQL and edited from a password-protected `/admin` dashboard. You don't need to change code or redeploy to update content.

## What's included

- **Public site** (`/`): animated hero, about, experience timeline, skills with progress bars, filterable projects grid, and a contact form that saves messages to the database.
- **Blog** (`/blog`): Markdown posts with tags, pagination, related posts, a table of contents, syntax highlighting and an RSS feed. Built for SEO (see [Blog & SEO](#4-blog--seo)).
- **Admin dashboard** (`/admin`): password-protected. Edit your profile, experience, skills and projects, read contact messages, and write and publish blog posts.
- **Image uploads**: drag in a file or paste an image URL. Uses Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set. Otherwise files go to `UPLOAD_DIR` on the server's disk and are served at `/uploads/…`.

## Tech stack

Next.js 14 · TypeScript · Tailwind CSS (+ typography) · Framer Motion · Prisma ORM · MySQL/MariaDB · react-markdown · `jose` (JWT sessions)

---

## 1. Local setup

### Requirements

- Node.js 18.18+ (Node 20 recommended)
- A MySQL or MariaDB database (local install, Docker, or your Hostinger database with Remote MySQL enabled)

### Steps

```bash
npm install
cp .env.example .env      # then fill it in (see below)
```

Edit `.env`:

```
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/portfolio"
ADMIN_USERNAME="priyank"
ADMIN_PASSWORD="a-strong-password"
AUTH_SECRET="..."                      # openssl rand -base64 48
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

```bash
npm run db:deploy   # create the tables (applies prisma/migrations)
npm run db:import   # load your existing content (exported from the old SQLite DB)
#   or, for an empty database with the default content:  npm run db:seed
npm run dev
```

Visit `http://localhost:3000` for the site and `http://localhost:3000/admin` for the dashboard.

### Changing the database schema

Edit `prisma/schema.prisma`, then run `npm run db:migrate -- --name describe-change` locally. This creates a new folder in `prisma/migrations/`. Commit it, and run `npm run db:deploy` against production.

---

## 2. Deploying to Hostinger (Business plan)

The site runs as a Node.js web app on Hostinger, with Hostinger's MySQL as the database.

### Step A — Create the database

1. In hPanel, open **Databases → MySQL Databases** and create a database and user. Note the database name, user, password and host.
2. To run the one-time setup from your own computer, enable **Remote MySQL** for your IP address in hPanel. You can run it over SSH on the server instead.

### Step B — Create the tables and import your content (one time)

From your machine, with `DATABASE_URL` pointing at the Hostinger database:

```bash
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DBNAME" npm run db:deploy
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DBNAME" npm run db:import
```

`db:import` copies everything from `prisma/data/sqlite-export.json`: profile, experience, skills, projects and messages. It's safe to re-run, because rows that already exist are skipped.

### Step C — Deploy the app

1. In hPanel, add a **Node.js web app** and connect this GitHub repository. Every push then redeploys the site.
2. Build command: `npm run build`. Start command: `npm start`. Node version: 20.
3. Set these environment variables:
   - `DATABASE_URL`: the Hostinger MySQL URL. Use the host hPanel shows for apps on the server, often `localhost`.
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL`: the exact URL visitors end up on, e.g. `https://www.priyankdesai.in`. Canonical URLs, the sitemap, RSS and social cards are all built from it, so it must not be a URL that redirects.
   - `UPLOAD_DIR`: a folder outside the app directory, e.g. `/home/<user>/portfolio-uploads`, so uploaded images survive redeploys. Alternatively set `BLOB_READ_WRITE_TOKEN` to keep using Vercel Blob.

When you change the schema later, run `npm run db:deploy` against production before (or right after) deploying the new code.

### Step D — Point the domain at Hostinger

The domain's DNS is already managed in Hostinger. Replace the records that point at Vercel (`A 76.76.21.21` and the `www` CNAME to `cname.vercel-dns.com`) with the ones hPanel gives for the web app. Then remove the domain from the Vercel project.

### Step E — Tell Google

Add the site in [Google Search Console](https://search.google.com/search-console), verify it, and submit `https://www.priyankdesai.in/sitemap.xml`. New posts are added to the sitemap automatically.

---

## 3. Using the admin dashboard

- **Profile**: name, title, tagline, bio, photo, contact details and social links. These are also used as the blog author details.
- **Experience / Skills / Projects**: add, edit, delete and reorder.
- **Messages**: contact form submissions.
- **Blog**: write posts in Markdown, with a live preview. Click **Insert image** to upload an image straight into a post. Tags are comma separated. Posts are either drafts or published, and a future publish date schedules them. Edit the meta title, meta description and canonical URL under **Search & social**, which includes a Google result preview and character counters.

Saving a post refreshes the blog pages, sitemap and RSS feed immediately.

---

## 4. Blog & SEO

| Feature | Where |
|---|---|
| Static pages, cached and refreshed hourly and on every save (ISR) | `src/app/blog/**` (`revalidate`), `revalidateBlog()` in `src/lib/blog-admin.ts` |
| Per-post title, description, canonical, Open Graph and Twitter tags | `generateMetadata` in `src/app/blog/[slug]/page.tsx` |
| `BlogPosting` + `BreadcrumbList` structured data (JSON-LD) | same file |
| Auto-generated 1200×630 social image when a post has no cover | `src/app/og/blog/[slug]/route.tsx` |
| Sitemap with posts and tag pages | `src/app/sitemap.ts` |
| RSS feed at `/blog/rss.xml` | `src/app/blog/rss.xml/route.ts` |
| Clean URLs: `/blog/<slug>`, `/blog/tag/<tag>`, `/blog/page/2` | `src/app/blog/` |
| Heading anchors, table of contents, related posts (internal links) | `src/components/blog/` |
| `noindex` toggle, and a canonical URL for posts first published elsewhere | Post editor → Search & social |

How it scales:
- Listings are paginated, at 12 posts per page.
- The newest 200 posts are pre-built at deploy time. Older ones are rendered on their first visit and then cached.
- Queries use the `(status, publishedAt)` index.
- One sitemap file holds up to 50,000 URLs. Beyond that, switch to `generateSitemaps()`.

---

## 5. Notes

- **Colors/branding**: `tailwind.config.ts` (`accent.violet`, `accent.cyan`, …).
- **Contact form** only saves to the database. To get email notifications, add a few lines using an email API such as [Resend](https://resend.com) in `src/app/api/contact/route.ts`.
- **Admin auth**: a single admin user, set by `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

---

## Project structure

```
prisma/schema.prisma            Database schema (MySQL), incl. Post and Tag
prisma/migrations/              SQL migrations (applied with npm run db:deploy)
prisma/import-sqlite-export.ts  One-time import of the old SQLite content
prisma/seed.ts                  Default content for an empty database
src/app/page.tsx                Homepage
src/app/blog/                   Blog index, posts, tags, pagination, RSS
src/app/og/blog/[slug]/         Generated social images
src/app/uploads/[...path]/      Serves locally stored uploads
src/app/admin/                  Admin login + dashboard (incl. blog editor)
src/app/api/admin/              Protected CRUD API routes
src/components/blog/            Markdown renderer, post card, pagination, JSON-LD
src/lib/                        Prisma client, auth, blog queries, markdown helpers
src/middleware.ts               Protects /admin and /api/admin
```
