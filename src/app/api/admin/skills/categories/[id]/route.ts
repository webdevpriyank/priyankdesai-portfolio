import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const category = await prisma.skillCategory.update({
    where: { id: params.id },
    data: {
      name: body.name ?? "",
      ...(typeof body.order === "number" ? { order: body.order } : {}),
    },
  });
  return NextResponse.json(category);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Skills in this category are removed automatically via onDelete: Cascade.
  await prisma.skillCategory.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
