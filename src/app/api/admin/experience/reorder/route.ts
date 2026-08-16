import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// body: { ids: string[] } — array of experience ids in the desired order
export async function POST(req: NextRequest) {
  const body = await req.json();
  const ids: string[] = body.ids ?? [];

  await prisma.$transaction(
    ids.map((id, index) =>
      prisma.experience.update({ where: { id }, data: { order: index } })
    )
  );

  return NextResponse.json({ ok: true });
}
