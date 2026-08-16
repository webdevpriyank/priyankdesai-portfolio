import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.experience.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const maxOrder = await prisma.experience.aggregate({ _max: { order: true } });

  const item = await prisma.experience.create({
    data: {
      role: body.role ?? "",
      company: body.company ?? "",
      companyUrl: body.companyUrl || null,
      location: body.location || null,
      startDate: body.startDate ?? "",
      endDate: body.current ? null : body.endDate || null,
      current: Boolean(body.current),
      description: body.description ?? "",
      order: (maxOrder._max.order ?? -1) + 1,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
