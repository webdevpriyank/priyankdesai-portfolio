import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const item = await prisma.project.update({
    where: { id: params.id },
    data: {
      title: body.title ?? "",
      client: body.client || null,
      url: body.url || null,
      imageUrl: body.imageUrl || null,
      description: body.description ?? "",
      tags: body.tags ?? "",
      featured: Boolean(body.featured),
      ...(typeof body.order === "number" ? { order: body.order } : {}),
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
