"use client";

import Image from "next/image";
import { useState } from "react";
import type { IconType } from "react-icons";
import {
  FiCloud,
  FiCode,
  FiDatabase,
  FiGitBranch,
  FiLayers,
  FiServer,
} from "react-icons/fi";
import {
  SiDotnet,
  SiFlutter,
  SiGraphql,
  SiLaravel,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
} from "react-icons/si";

type ClientProject = {
  id: string;
  title: string;
  client: string | null;
  url: string | null;
};

type TechCategory = {
  id: string;
  skills: { id: string; name: string }[];
};

const techIcons: Record<string, IconType> = {
  ".NET": SiDotnet,
  "Node.js": SiNodedotjs,
  Python: SiPython,
  "Laravel (PHP)": SiLaravel,
  "REST & GraphQL APIs": SiGraphql,
  "Next.js": SiNextdotjs,
  "React.js": SiReact,
  Flutter: SiFlutter,
  "Tailwind CSS": SiTailwindcss,
  PostgreSQL: SiPostgresql,
  MySQL: SiMysql,
  MongoDB: SiMongodb,
  DynamoDB: FiDatabase,
  Redis: SiRedis,
  AWS: FiCloud,
  "Infrastructure Management": FiServer,
  Microservices: FiLayers,
  "DevOps / CI-CD": FiGitBranch,
};

function getDomain(url: string | null) {
  if (!url) return null;

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function ClientMark({ name, url }: { name: string; url: string | null }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const domain = getDomain(url);

  return (
    <div className="flex h-14 min-w-[190px] items-center gap-3 border border-white/10 bg-white/[0.03] px-4">
      <span className="flex h-8 w-8 flex-none items-center justify-center overflow-hidden bg-white/10 text-xs font-bold text-white">
        {domain && !logoFailed ? (
          <Image
            src={`https://logo.clearbit.com/${domain}`}
            alt=""
            width={32}
            height={32}
            unoptimized
            onError={() => setLogoFailed(true)}
          />
        ) : (
          name.slice(0, 2).toUpperCase()
        )}
      </span>
      <span className="whitespace-nowrap text-sm font-medium text-slate-300">
        {name}
      </span>
    </div>
  );
}

export default function ClientTechMarquee({
  projects,
  categories,
}: {
  projects: ClientProject[];
  categories: TechCategory[];
}) {
  const clients = Array.from(
    new Map(
      projects.map((project) => {
        const name = project.client || project.title;
        return [name, { name, url: project.url }];
      })
    ).values()
  );
  const technologies = categories.flatMap((category) => category.skills);

  if (clients.length === 0 && technologies.length === 0) return null;

  return (
    <section id="client-tech" className="relative overflow-hidden border-y border-white/5 py-14">
      <div className="section-container">
        {clients.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Trusted by client teams
            </p>
            <div className="mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
              <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
                {[...clients, ...clients].map((client, index) => (
                  <div className="mr-3" key={`${client.name}-${index}`}>
                    <ClientMark name={client.name} url={client.url} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {technologies.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Technologies I work with
            </p>
            <div className="mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
              <div className="flex w-max animate-marquee hover:[animation-play-state:paused] [animation-direction:reverse]">
                {[...technologies, ...technologies].map((technology, index) => {
                  const Icon = techIcons[technology.name] ?? FiCode;
                  return (
                    <div
                      className="mr-3 flex h-12 items-center gap-2 border border-white/10 bg-base-800/70 px-4 text-slate-300"
                      key={`${technology.id}-${index}`}
                    >
                      <Icon className="text-accent-cyan" size={19} />
                      <span className="whitespace-nowrap text-sm font-medium">
                        {technology.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}