import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  const name = body?.name?.toString().trim();
  const email = body?.email?.toString().trim();
  const message = body?.message?.toString().trim();

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (name.length > 200 || email.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "Input too long" }, { status: 400 });
  }

  await prisma.contactMessage.create({
    data: { name, email, message },
  });

  return NextResponse.json({ ok: true });
}
