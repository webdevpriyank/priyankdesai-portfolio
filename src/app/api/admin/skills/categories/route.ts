import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.skillCategory.findMany({
    orderBy: { order: "asc" },
    include: { skills: { orderBy: { order: "asc" } } },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const maxOrder = await prisma.skillCategory.aggregate({ _max: { order: true } });

  const category = await prisma.skillCategory.create({
    data: {
      name: body.name ?? "New category",
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });
  return NextResponse.json(category, { status: 201 });
}
