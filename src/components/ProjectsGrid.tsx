"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { FiExternalLink } from "react-icons/fi";
import Reveal from "./Reveal";

export type ProjectItem = {
  id: string;
  title: string;
  client: string | null;
  url: string | null;
  imageUrl: string | null;
  description: string;
  tags: string;
  featured: boolean;
};

function getWebsiteScreenshotUrl(url: string | null) {
  if (!url) return null;

  try {
    const websiteUrl = new URL(url);
    if (websiteUrl.protocol !== "http:" && websiteUrl.protocol !== "https:") {
      return null;
    }
    return `https://image.thum.io/get/width/1200/crop/750/noanimate/${websiteUrl.href}`;
  } catch {
    return null;
  }
}

export default function ProjectsGrid({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState("All");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) =>
      p.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => set.add(t))
    );
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((p) =>
          p.tags
            .split(",")
            .map((t) => t.trim())
            .includes(filter)
        );

  return (
    <section id="projects" className="relative py-28">
      <div className="section-container">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-cyan">
            Selected work
          </p>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Projects & <span className="text-gradient">freelance clients</span>
          </h2>
          <p className="mt-4 max-w-2xl text-slate-400">
            A selection of products and client websites shipped over the years —
            and many more built along the way.
          </p>
        </Reveal>

        {allTags.length > 2 && (
          <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setFilter(tag)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  filter === tag
                    ? "bg-gradient-to-r from-accent-violet to-accent-cyan text-white"
                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tag}
              </button>
            ))}
          </Reveal>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <motion.div
                layout
                key={project.id}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-slate-500">
            No projects in this category yet.
          </p>
        )}
      </div>
    </section>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  const tags = project.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const cardClassName =
    "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-glass transition hover:-translate-y-1.5 hover:border-accent-violet/40";

  if (project.url) {
    return (
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClassName}
      >
        <ProjectCardBody project={project} tags={tags} />
      </a>
    );
  }

  return (
    <div className={cardClassName}>
      <ProjectCardBody project={project} tags={tags} />
    </div>
  );
}

function ProjectCardBody({
  project,
  tags,
}: {
  project: ProjectItem;
  tags: string[];
}) {
  const [screenshotFailed, setScreenshotFailed] = useState(false);
  const screenshotUrl = getWebsiteScreenshotUrl(project.url);
  const previewUrl = screenshotFailed ? project.imageUrl : screenshotUrl ?? project.imageUrl;

  return (
    <>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-base-800 to-base-700">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt={screenshotUrl && !screenshotFailed ? `Screenshot of ${project.title}` : project.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover transition duration-500 group-hover:scale-105"
            onError={() => setScreenshotFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-3xl font-bold text-white/10">
              {project.title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
        {project.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-accent-violet to-accent-cyan px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
            Featured
          </span>
        )}
        {project.url && (
          <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
            <FiExternalLink size={14} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold text-white transition group-hover:text-accent-cyan">
          {project.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
          {project.description}
        </p>
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
