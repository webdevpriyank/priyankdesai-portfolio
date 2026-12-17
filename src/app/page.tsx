import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Experience, Profile, Project, Skill, SkillCategory } from "@prisma/client";
import Navbar from "@/components/Navbar";
import BackgroundFX from "@/components/BackgroundFX";
import Hero from "@/components/Hero";
import About from "@/components/About";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import SkillsSection from "@/components/SkillsSection";
import ProjectsGrid from "@/components/ProjectsGrid";
import ClientTechMarquee from "@/components/ClientTechMarquee";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

// Always read fresh data from the database so edits made in /admin show up
// immediately without needing a rebuild/redeploy.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
};

const DEFAULT_PROFILE = {
  name: "Priyank Desai",
  title: "Head of Product Development",
  tagline:
    "I design, build and scale digital products across the full stack — from fintech platforms to freelance ventures.",
  bio: "Content hasn't been added yet. Log into /admin to set up your profile.",
  email: "hello@priyankdesai.in",
  phone: "+918347985001",
  location: "Vapi, Gujarat, India",
  avatarUrl: null as string | null,
  resumeUrl: null as string | null,
  githubUrl: null as string | null,
  linkedinUrl: null as string | null,
  twitterUrl: null as string | null,
  yearsActive: 2011,
};

type HomeContent = [
  Profile | null,
  Experience[],
  Array<SkillCategory & { skills: Skill[] }>,
  Project[],
];

export default async function Home() {
  const [profile, experience, skillCategories, projects] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.experience.findMany({ orderBy: { order: "asc" } }),
    prisma.skillCategory.findMany({
      orderBy: { order: "asc" },
      include: { skills: { orderBy: { order: "asc" } } },
    }),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
  ]).catch((error): HomeContent => {
    console.error("Unable to load portfolio content:", error);
    return [null, [], [], []];
  });

  const p = profile ?? DEFAULT_PROFILE;

  return (
    <>
      <BackgroundFX />
      <Navbar name={p.name} />
      <main>
        <Hero
          name={p.name}
          title={p.title}
          tagline={p.tagline}
          location={p.location}
          avatarUrl={p.avatarUrl}
          resumeUrl={p.resumeUrl}
          yearsActive={p.yearsActive}
        />
        {(projects.length > 0 || skillCategories.length > 0) && (
          <ClientTechMarquee
            projects={projects}
            categories={skillCategories}
          />
        )}
        <About bio={p.bio} />
        {experience.length > 0 && <ExperienceTimeline items={experience} />}
        {skillCategories.length > 0 && (
          <SkillsSection categories={skillCategories} />
        )}
        {projects.length > 0 && <ProjectsGrid projects={projects} />}
        <ContactSection email={p.email} phone={p.phone} location={p.location} />
      </main>
      <Footer
        name={p.name}
        githubUrl={p.githubUrl}
        linkedinUrl={p.linkedinUrl}
        twitterUrl={p.twitterUrl}
      />
    </>
  );
}
