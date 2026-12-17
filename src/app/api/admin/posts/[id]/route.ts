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

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    include: adminPostInclude,
  });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(post);
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const existing = await prisma.post.findUnique({
    where: { id: params.id },
    select: { slug: true, publishedAt: true },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  try {
    const { data, tagNames } = parsePostInput(body, existing.publishedAt);
    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        ...data,
        tags: { set: [], connectOrCreate: tagConnect(tagNames) },
      },
      include: adminPostInclude,
    });
    await prisma.tag.deleteMany({ where: { posts: { none: {} } } });
    revalidateBlog();
    return NextResponse.json(post);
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

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const post = await prisma.post.delete({
    where: { id: params.id },
    select: { slug: true },
  });
  // Drop tags no longer attached to any post.
  await prisma.tag.deleteMany({ where: { posts: { none: {} } } });
  revalidateBlog();
  return NextResponse.json({ ok: true });
}
