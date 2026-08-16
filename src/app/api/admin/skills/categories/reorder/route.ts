import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const ids: string[] = body.ids ?? [];

  await prisma.$transaction(
    ids.map((id, index) =>
      prisma.skillCategory.update({ where: { id }, data: { order: index } })
    )
  );

  return NextResponse.json({ ok: true });
}
