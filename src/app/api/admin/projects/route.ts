import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.project.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const maxOrder = await prisma.project.aggregate({ _max: { order: true } });

  const item = await prisma.project.create({
    data: {
      title: body.title ?? "",
      client: body.client || null,
      url: body.url || null,
      imageUrl: body.imageUrl || null,
      description: body.description ?? "",
      tags: body.tags ?? "",
      featured: Boolean(body.featured),
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
