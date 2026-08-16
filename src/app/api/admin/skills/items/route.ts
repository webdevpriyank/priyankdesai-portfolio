import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.categoryId) {
    return NextResponse.json({ error: "categoryId is required" }, { status: 400 });
  }

  const maxOrder = await prisma.skill.aggregate({
    _max: { order: true },
    where: { categoryId: body.categoryId },
  });

  const skill = await prisma.skill.create({
    data: {
      name: body.name ?? "New skill",
      level: Number(body.level) || 80,
      categoryId: body.categoryId,
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });
  return NextResponse.json(skill, { status: 201 });
}
