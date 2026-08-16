# Priyank Desai — Portfolio

A dark, animated, fully dynamic portfolio built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion and Prisma. Every piece of content on the public site — profile/bio, experience, skills, projects/clients and contact messages — is stored in a local SQLite database and editable from a password-protected `/admin` dashboard. No code changes or redeploys are needed to update content.

## What's included

- **Public site** (`/`): animated hero, about, experience timeline, skills with progress bars, filterable projects grid, and a contact form that saves messages to the database.
- **Admin dashboard** (`/admin`): password-protected. Edit your profile/bio/photo, add/edit/delete/reorder experience entries, skill categories & skills, projects (with image upload), and read contact form submissions.
- **Image uploads**: drag in a file or paste an image URL. Uses Vercel Blob storage when configured (recommended for Vercel deployments), falling back to local disk storage otherwise.

## Tech stack

Next.js 14 · TypeScript · Tailwind CSS · Framer Motion · Prisma ORM · SQLite · `jose` (JWT sessions) · `@vercel/blob`

---

## 1. Local setup

### Requirements

- Node.js 18.18+ (Node 20 recommended)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment file
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="file:./dev.db"           # local SQLite database
ADMIN_USERNAME="priyank"               # whatever you want to log in with
ADMIN_PASSWORD="a-strong-password"     # change this
AUTH_SECRET="..."                      # generate with: openssl rand -base64 48
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

```bash
# 3. Create the SQLite database and apply the schema
npx prisma db push

# 4. Seed it with your profile, experience, skills and freelance clients
npm run db:seed

# 5. Run the dev server
npm run dev
```

Visit `http://localhost:3000` for the site and `http://localhost:3000/admin` to log in and edit content.

---

## 2. Deploying to priyankdesai.in

SQLite requires a host with persistent filesystem storage. Deploy this project to a traditional Node.js host or VPS and keep `prisma/dev.db` on persistent storage. Vercel's serverless filesystem is not suitable for SQLite because database writes do not persist between invocations.

### Step A — Push this project to GitHub

```bash
git init
git add .
git commit -m "Initial portfolio"
gh repo create priyankdesai-portfolio --private --source=. --push
# (or create a repo on github.com and `git remote add origin ...` + `git push`)
```

### Step B — Configure the production environment

1. Go to [vercel.com/new](https://vercel.com/new) → import your GitHub repo.
2. Configure the environment variables for your host:
   - `DATABASE_URL` — `file:./dev.db`, or the SQLite file path appropriate for the host
   - `ADMIN_USERNAME` — your admin login username
   - `ADMIN_PASSWORD` — a strong password
   - `AUTH_SECRET` — output of `openssl rand -base64 48`
   - `NEXT_PUBLIC_SITE_URL` — `https://priyankdesai.in`
3. Deploy the application using your host's Node.js deployment process.
4. Run the schema push + seed once on the host:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

### Step C — Point priyankdesai.in at your host

1. Add `priyankdesai.in` (and optionally `www.priyankdesai.in`) in your hosting provider's domain settings.
2. Add the DNS records shown by your provider at your domain registrar.
3. DNS changes can take a few minutes to a few hours to propagate.

Once that's done, your live site is `https://priyankdesai.in` and your content editor is `https://priyankdesai.in/admin`.

---

## 3. Using the admin dashboard

- **Profile** — your name, title, tagline, bio, photo, contact details and social links (powers the Hero/About/Contact sections).
- **Experience** — add/edit/delete roles, reorder with the up/down arrows, mark one as "current".
- **Skills** — organize into categories (e.g. "Backend & Languages") and add skills with a 0–100 proficiency level, shown as animated progress bars.
- **Projects** — your freelance clients and product work. Upload an image or paste one, add a live URL, tags (comma separated, used for the filter buttons on the site), and mark items as "Featured" to highlight them.
- **Messages** — anything submitted through the public contact form lands here; mark as read or delete.

All changes appear on the live site immediately — the homepage always reads fresh data from the database (no caching/rebuild needed).

---

## 4. Notes & things you may want to tweak

- **Colors/branding**: edit `tailwind.config.ts` (`accent.violet`, `accent.cyan`, etc.) to change the gradient theme.
- **Sections**: each homepage section is its own component in `src/components/` (`Hero.tsx`, `About.tsx`, `ExperienceTimeline.tsx`, `SkillsSection.tsx`, `ProjectsGrid.tsx`, `ContactSection.tsx`) — safe to reorder, restyle, or add new ones in `src/app/page.tsx`.
- **Contact form**: currently just saves messages to the database (viewable in `/admin/messages`). If you'd like an email notification sent to you when someone submits the form, the cleanest free option is [Resend](https://resend.com) — a few lines in `src/app/api/contact/route.ts` would send it.
- **Admin auth**: single admin user via `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars — simple and sufficient for a personal site. If you ever want multiple editors or social login, that would need a proper auth provider (e.g. NextAuth) swapped in.
- **A note on this build**: this project was written directly (not run through `npm install`/`npm run build`) because the sandbox this was built in doesn't have access to the npm registry. The code has been checked carefully and syntax-verified, but please run `npm install && npm run build` after downloading and let me know if anything errors — happy to fix it immediately.

---

## Project structure

```
prisma/schema.prisma       Database schema (Profile, Experience, SkillCategory, Skill, Project, ContactMessage)
prisma/seed.ts             Seeds your real profile/experience/skills/client data
src/app/page.tsx           Public homepage (server component, reads from DB)
src/app/layout.tsx         Root layout + SEO metadata
src/app/admin/             Admin login + dashboard (profile/experience/skills/projects/messages)
src/app/api/admin/         Protected CRUD API routes used by the dashboard
src/app/api/contact/       Public contact form endpoint
src/components/            Public site sections (Hero, About, Experience, Skills, Projects, Contact, Footer)
src/components/admin/      Admin-only form controls + image uploader
src/lib/                   Prisma client, auth (JWT session) helpers
src/middleware.ts          Protects /admin and /api/admin routes
```

# priyankdesai-portfolio
