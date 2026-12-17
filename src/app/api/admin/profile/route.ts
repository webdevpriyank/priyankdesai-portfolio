import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let profile = await prisma.profile.findFirst();
  if (!profile) {
    profile = await prisma.profile.create({ data: { bio: "" } });
  }
  return NextResponse.json(profile);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const existing = await prisma.profile.findFirst();

  const data = {
    name: body.name ?? "",
    title: body.title ?? "",
    tagline: body.tagline ?? "",
    bio: body.bio ?? "",
    email: body.email ?? "",
    phone: body.phone ?? "",
    location: body.location ?? "",
    avatarUrl: body.avatarUrl || null,
    resumeUrl: body.resumeUrl || null,
    githubUrl: body.githubUrl || null,
    linkedinUrl: body.linkedinUrl || null,
    twitterUrl: body.twitterUrl || null,
    yearsActive: Number(body.yearsActive) || 2011,
  };

  const profile = existing
    ? await prisma.profile.update({ where: { id: existing.id }, data })
    : await prisma.profile.create({ data });

  return NextResponse.json(profile);
}
