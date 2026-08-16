import Reveal from "./Reveal";
import { FiBriefcase, FiExternalLink } from "react-icons/fi";

export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  companyUrl: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  description: string;
};

export default function ExperienceTimeline({
  items,
}: {
  items: ExperienceItem[];
}) {
  return (
    <section id="experience" className="relative py-28">
      <div className="section-container">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-cyan">
            Career
          </p>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Experience & <span className="text-gradient">journey</span>
          </h2>
        </Reveal>

        <div className="relative mt-16">
          <div className="absolute bottom-0 left-[19px] top-2 w-px bg-gradient-to-b from-accent-violet via-white/10 to-transparent sm:left-[23px]" />

          <div className="space-y-10">
            {items.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.06}>
                <div className="relative flex gap-6 sm:gap-8">
                  <div className="relative z-10 flex h-10 w-10 flex-none items-center justify-center rounded-full border border-white/10 bg-base-800 sm:h-12 sm:w-12">
                    {item.current ? (
                      <span className="absolute h-full w-full animate-ping rounded-full bg-accent-violet/30" />
                    ) : null}
                    <FiBriefcase
                      className={item.current ? "text-accent-cyan" : "text-slate-500"}
                    />
                  </div>

                  <div className="flex-1 rounded-2xl bg-glass p-6 transition hover:border-accent-violet/40">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {item.role}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                          {item.company}
                          {item.companyUrl && (
                            <a
                              href={item.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent-cyan hover:text-white"
                            >
                              <FiExternalLink size={13} />
                            </a>
                          )}
                          {item.location && (
                            <span className="text-slate-600"> · {item.location}</span>
                          )}
                        </p>
                      </div>
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                          item.current
                            ? "bg-emerald-400/10 text-emerald-400"
                            : "bg-white/5 text-slate-400"
                        }`}
                      >
                        {item.startDate} — {item.current ? "Present" : item.endDate}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-4 text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
