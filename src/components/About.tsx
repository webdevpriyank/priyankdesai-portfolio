import Reveal from "./Reveal";
import { FiCode, FiPenTool, FiTrendingUp, FiUsers } from "react-icons/fi";

const PILLARS = [
  {
    icon: FiCode,
    title: "Full-stack depth",
    desc: ".NET, Node.js, Python, Next.js, React & Flutter — comfortable owning a product from database to UI.",
  },
  {
    icon: FiUsers,
    title: "Team & product leadership",
    desc: "From IT Head to Product Manager to Head of Product Development — leading engineers and shaping roadmaps.",
  },
  {
    icon: FiTrendingUp,
    title: "Infra that scales",
    desc: "AWS, microservices and DevOps practices behind products that need to stay up and move fast.",
  },
  {
    icon: FiPenTool,
    title: "UI/UX & brand systems",
    desc: "Designing clear product experiences, visual systems and brand touchpoints that make complex products feel effortless.",
  },
];

export default function About({ bio }: { bio: string }) {
  return (
    <section id="about" className="relative py-28">
      <div className="section-container">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-cyan">
            About
          </p>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            From part-time developer to{" "}
            <span className="text-gradient">product leader</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-8">
          <p className="text-base leading-relaxed text-slate-400 sm:text-lg">
            {bio}
          </p>
        </Reveal>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={0.15 + i * 0.1}>
              <div className="group h-full rounded-2xl bg-glass p-6 transition hover:-translate-y-1 hover:border-accent-violet/40">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet/20 to-accent-cyan/20 text-accent-cyan">
                  <p.icon size={20} />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {p.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
