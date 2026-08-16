"use client";

import { motion } from "framer-motion";
import Reveal from "./Reveal";

export type SkillCategoryItem = {
  id: string;
  name: string;
  skills: { id: string; name: string; level: number }[];
};

export default function SkillsSection({
  categories,
}: {
  categories: SkillCategoryItem[];
}) {
  return (
    <section id="skills" className="relative py-28">
      <div className="section-container">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-cyan">
            Toolbox
          </p>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Skills & <span className="text-gradient">technologies</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {categories.map((cat, ci) => (
            <Reveal key={cat.id} delay={ci * 0.08}>
              <div className="h-full rounded-2xl bg-glass p-6 sm:p-8">
                <h3 className="font-display text-base font-semibold text-white">
                  {cat.name}
                </h3>
                <div className="mt-6 space-y-5">
                  {cat.skills.map((skill) => (
                    <div key={skill.id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="text-slate-300">{skill.name}</span>
                        <span className="text-slate-500">{skill.level}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                        <motion.div
                          initial={{ width: `${skill.level}%` }}
                          whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full rounded-full bg-gradient-to-r from-accent-violet to-accent-cyan"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
