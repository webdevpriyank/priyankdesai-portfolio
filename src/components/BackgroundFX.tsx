export default function BackgroundFX() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-base-950"
    >
      {/* grid */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_30%,transparent_75%)]" />

      {/* glow blobs */}
      <div className="absolute -top-40 -left-40 h-[32rem] w-[32rem] rounded-full bg-accent-violet/25 blur-[120px] animate-blob" />
      <div className="absolute top-1/3 -right-40 h-[28rem] w-[28rem] rounded-full bg-accent-cyan/20 blur-[120px] animate-blob [animation-delay:4s]" />
      <div className="absolute bottom-0 left-1/4 h-[26rem] w-[26rem] rounded-full bg-fuchsia-500/20 blur-[120px] animate-blob [animation-delay:8s]" />

      <div className="absolute -right-12 top-24 hidden w-[34rem] opacity-[0.12] lg:block animate-code-drift">
        <pre className="font-mono text-xs leading-7 text-white/80">
          <span className="text-accent-cyan">const</span>{" product = {"}
          {"\n  "}<span className="text-accent-fuchsia">strategy</span>{": \"clarity\","}
          {"\n  "}<span className="text-accent-fuchsia">experience</span>{": \"human\","}
          {"\n  "}<span className="text-accent-fuchsia">systems</span>{": \"scalable\","}
          {"\n  "}<span className="text-accent-fuchsia">shipping</span>{": \"continuous\","}
          {"\n};"}
          {"\n\n"}<span className="text-accent-cyan">function</span>{" build(value) {"}
          {"\n  "}<span className="text-accent-cyan">return</span>{" value"}
          {"\n    .design()"}
          {"\n    .prototype()"}
          {"\n    .ship();"}
          {"\n}"}
        </pre>
      </div>

      <div className="absolute -left-16 bottom-16 hidden w-[30rem] opacity-[0.1] lg:block animate-code-drift-reverse">
        <pre className="font-mono text-xs leading-7 text-white/80">
          <span className="text-accent-cyan">interface</span>{" Product {"}
          {"\n  "}<span className="text-accent-fuchsia">brand</span>{": Identity;"}
          {"\n  "}<span className="text-accent-fuchsia">ux</span>{": Intentional;"}
          {"\n  "}<span className="text-accent-fuchsia">platform</span>{": Reliable;"}
          {"\n}"}
          {"\n\n"}<span className="text-accent-cyan">await</span>{" launch({"}
          {"\n  craft: true,"}
          {"\n  measure: true,"}
          {"\n  improve: true,"}
          {"\n});"}
        </pre>
      </div>

      {/* vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-base-950" />
    </div>
  );
}
