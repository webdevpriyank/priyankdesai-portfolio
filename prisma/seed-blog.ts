/**
 * Loads the Markdown posts in content/blog/*.md into the database.
 *
 *   npm run db:seed-blog            # create posts that don't exist yet
 *
 * Posts are matched by slug and only ever CREATED — a post that already exists
 * is skipped, so edits made later in /admin are never overwritten.
 *
 * File format: a front-matter block between two "---" lines with
 * `key: value` pairs (title, slug, excerpt, metaTitle, metaDescription,
 * tags, cover, coverAlt, optional publishedAt), followed by the Markdown body.
 */
import { existsSync, readdirSync, readFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { parseTagNames, readingMinutes, slugify } from "../src/lib/markdown";

const envFile = path.join(__dirname, "..", ".env");
if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);

const prisma = new PrismaClient();
const contentDir = path.join(__dirname, "..", "content", "blog");

type FrontMatter = Record<string, string>;

function parse(file: string): { meta: FrontMatter; body: string } {
  const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`${path.basename(file)}: missing front matter`);
  const meta: FrontMatter = {};
  for (const line of match[1].split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    meta[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, "$1");
  }
  return { meta, body: match[2].trim() + "\n" };
}

async function main() {
  const files = readdirSync(contentDir).filter((f) => f.endsWith(".md")).sort();
  const now = Date.now();

  for (const [i, file] of files.entries()) {
    const { meta, body } = parse(path.join(contentDir, file));
    const slug = slugify(meta.slug || meta.title);
    for (const field of ["title", "excerpt"]) {
      if (!meta[field]) throw new Error(`${file}: "${field}" is required`);
    }

    const exists = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
    if (exists) {
      console.log(`skip     /blog/${slug} (already exists)`);
      continue;
    }

    const tags = parseTagNames(meta.tags).map((name) => {
      const tagSlug = slugify(name);
      return { where: { slug: tagSlug }, create: { name, slug: tagSlug } };
    });

    await prisma.post.create({
      data: {
        slug,
        title: meta.title,
        excerpt: meta.excerpt,
        content: body,
        metaTitle: meta.metaTitle || null,
        metaDescription: meta.metaDescription || null,
        coverImageUrl: meta.cover || null,
        coverImageAlt: meta.coverAlt || null,
        status: "PUBLISHED",
        // Stagger by a minute so listing order is stable (file order = newest last).
        publishedAt: meta.publishedAt ? new Date(meta.publishedAt) : new Date(now - (files.length - i) * 60_000),
        readingMinutes: readingMinutes(body),
        tags: { connectOrCreate: tags },
      },
    });
    console.log(`created  /blog/${slug}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
