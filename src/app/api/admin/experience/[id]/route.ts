import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const item = await prisma.experience.update({
    where: { id: params.id },
    data: {
      role: body.role ?? "",
      company: body.company ?? "",
      companyUrl: body.companyUrl || null,
      location: body.location || null,
      startDate: body.startDate ?? "",
      endDate: body.current ? null : body.endDate || null,
      current: Boolean(body.current),
      description: body.description ?? "",
      ...(typeof body.order === "number" ? { order: body.order } : {}),
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.experience.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
