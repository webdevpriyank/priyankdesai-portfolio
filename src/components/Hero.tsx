"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { FiArrowDown, FiDownload, FiMapPin } from "react-icons/fi";
import AnimatedName from "./AnimatedName";

export default function Hero({
  name,
  title,
  tagline,
  location,
  avatarUrl,
  resumeUrl,
  yearsActive,
}: {
  name: string;
  title: string;
  tagline: string;
  location: string;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
  yearsActive: number;
}) {
  const yearsExperience = new Date().getFullYear() - yearsActive;

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pt-28"
    >
      <div className="section-container grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Available for select freelance projects
          </motion.div>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-lg font-medium text-slate-400 sm:text-xl"
          >
            Hi, I&apos;m
          </motion.p>

          <h1 className="mt-1 leading-[1.05]">
            <AnimatedName
              name={name}
              className="text-4xl sm:text-6xl lg:text-7xl"
            />
          </h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.1 }}
            className="mt-8 font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl"
          >
            {title}.
          </motion.p>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.2 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
          >
            {tagline}
          </motion.p>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.3 }}
            className="mt-4 flex items-center gap-2 text-sm text-slate-500"
          >
            <FiMapPin className="text-accent-cyan" />
            {location}
          </motion.div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.4 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-violet to-accent-cyan px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-violet/25 transition hover:brightness-110"
            >
              View my work
              <FiArrowDown className="transition group-hover:translate-y-0.5" />
            </a>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <FiDownload />
                Resume
              </a>
            )}
          </motion.div>

          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.6 }}
            className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-8"
          >
            <Stat value={`${yearsExperience}+`} label="Years building software" />
            <Stat value="6" label="Roles & leadership stops" />
            <Stat value="10+" label="Freelance clients shipped" />
          </motion.div>
        </div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto aspect-square w-full max-w-sm"
        >
          <div className="absolute inset-0 animate-spin-slow rounded-[2.5rem] bg-gradient-to-br from-accent-violet via-fuchsia-500 to-accent-cyan opacity-40 blur-2xl" />
          <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] border border-white/10 bg-base-800 glow-border">
            {avatarUrl ? (
              <>
                <Image
                  src={avatarUrl}
                  alt={name}
                  fill
                  sizes="(max-width: 768px) 320px, 420px"
                  className="object-cover brightness-75 saturate-75 contrast-110"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-base-950/70 via-transparent to-accent-cyan/20 mix-blend-screen"
                />
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-base-800 to-base-700">
                <span className="font-display text-6xl font-bold text-gradient">
                  {name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
            )}
          </div>
          <div className="absolute -bottom-6 -right-4 flex items-center gap-3 animate-float rounded-2xl bg-glass px-4 py-3 shadow-xl">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white p-1.5">
              <Image
                src="https://yallapay.mobi/yallapay_logo.png"
                alt="YallaPay"
                width={36}
                height={36}
                unoptimized
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <p className="text-xs text-slate-400">Currently building</p>
              <p className="text-sm font-semibold text-white">Fintech @ YallaPay</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-bold text-white sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs leading-snug text-slate-500">{label}</p>
    </div>
  );
}
