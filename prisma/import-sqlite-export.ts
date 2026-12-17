/**
 * One-time migration: copies the content exported from the old SQLite database
 * (prisma/data/sqlite-export.json) into the MySQL database in DATABASE_URL.
 *
 *   npx prisma migrate deploy   # create the tables first
 *   npm run db:import
 *
 * Safe to re-run: rows whose id already exists are skipped.
 */
import { existsSync, readFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

// The Prisma CLI reads .env automatically, but a plain script does not.
const envFile = path.join(__dirname, "..", ".env");
if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);

const prisma = new PrismaClient();

type Row = Record<string, unknown>;

const exportPath = path.join(__dirname, "data", "sqlite-export.json");
const data = JSON.parse(readFileSync(exportPath, "utf8")) as Record<string, Row[]>;

// SQLite stores booleans as 0/1 and DateTime as epoch milliseconds.
const bool = (v: unknown) => v === 1 || v === true || v === "1";
const date = (v: unknown) => (v == null ? new Date() : new Date(Number(v)));

async function main() {
  const results: Record<string, number> = {};

  results.Profile = (
    await prisma.profile.createMany({
      data: (data.Profile ?? []).map((r) => ({
        ...(r as object),
        bio: (r.bio as string) ?? "",
        updatedAt: date(r.updatedAt),
      })) as never,
      skipDuplicates: true,
    })
  ).count;

  results.Experience = (
    await prisma.experience.createMany({
      data: (data.Experience ?? []).map((r) => ({
        ...(r as object),
        current: bool(r.current),
        createdAt: date(r.createdAt),
        updatedAt: date(r.updatedAt),
      })) as never,
      skipDuplicates: true,
    })
  ).count;

  results.SkillCategory = (
    await prisma.skillCategory.createMany({
      data: (data.SkillCategory ?? []) as never,
      skipDuplicates: true,
    })
  ).count;

  results.Skill = (
    await prisma.skill.createMany({
      data: (data.Skill ?? []) as never,
      skipDuplicates: true,
    })
  ).count;

  results.Project = (
    await prisma.project.createMany({
      data: (data.Project ?? []).map((r) => ({
        ...(r as object),
        featured: bool(r.featured),
        createdAt: date(r.createdAt),
        updatedAt: date(r.updatedAt),
      })) as never,
      skipDuplicates: true,
    })
  ).count;

  results.ContactMessage = (
    await prisma.contactMessage.createMany({
      data: (data.ContactMessage ?? []).map((r) => ({
        ...(r as object),
        read: bool(r.read),
        createdAt: date(r.createdAt),
      })) as never,
      skipDuplicates: true,
    })
  ).count;

  for (const [table, count] of Object.entries(results)) {
    console.log(`${table}: imported ${count} of ${(data[table] ?? []).length}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
