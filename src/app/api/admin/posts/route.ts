import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  PostInputError,
  adminPostInclude,
  isUniqueSlugError,
  parsePostInput,
  revalidateBlog,
  tagConnect,
} from "@/lib/blog-admin";

export async function GET() {
  const posts = await prisma.post.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      readingMinutes: true,
      tags: { select: { name: true } },
    },
    orderBy: [{ updatedAt: "desc" }],
  });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  try {
    const { data, tagNames } = parsePostInput(body);
    const post = await prisma.post.create({
      data: { ...data, tags: { connectOrCreate: tagConnect(tagNames) } },
      include: adminPostInclude,
    });
    revalidateBlog();
    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    if (err instanceof PostInputError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (isUniqueSlugError(err)) {
      return NextResponse.json(
        { error: "Another post already uses this slug" },
        { status: 409 }
      );
    }
    throw err;
  }
}
