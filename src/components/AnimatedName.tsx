"use client";

import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.15,
    },
  },
};

const letter = {
  hidden: { opacity: 0, y: 40, rotateX: -90, scale: 0.6 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { type: "spring" as const, damping: 12, stiffness: 200 },
  },
};

/**
 * Big, creative, animated rendering of a name — used in the hero.
 * Each letter springs in on mount, the whole name sits on a shimmering
 * animated gradient, a hand-drawn squiggle draws itself underneath, and a
 * small rotated "signature" sticker pops in beside it.
 */
export default function AnimatedName({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const words = name.split(" ");

  return (
    <span className={`relative inline-block ${className}`}>
      <motion.span
        variants={container}
        initial="show"
        animate="show"
        style={{ perspective: 800 }}
        className="inline-block font-creative font-extrabold tracking-tight text-white"
      >
        {words.map((word, wi) => (
          <span key={wi} className="mr-[0.22em] inline-block last:mr-0">
            {word.split("").map((char, ci) => (
              <motion.span
                key={`${wi}-${ci}`}
                variants={letter}
                whileHover={{
                  y: -6,
                  scale: 1.08,
                  transition: { type: "spring", stiffness: 300, damping: 10 },
                }}
                className="inline-block will-change-transform"
              >
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.span>

      {/* Hand-drawn squiggle underline that draws itself in */}
      <motion.svg
        viewBox="0 0 300 24"
        preserveAspectRatio="none"
        className="absolute -bottom-3 left-0 h-4 w-full sm:-bottom-4 sm:h-5"
        aria-hidden
      >
        <defs>
          <linearGradient id="nameUnderline" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <motion.path
          d="M2 14 C 40 4, 70 20, 110 12 S 180 4, 220 14 S 270 20, 298 10"
          fill="none"
          stroke="url(#nameUnderline)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ pathLength: 1, opacity: 1 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.9, ease: "easeInOut" }}
        />
      </motion.svg>

      {/* Handwritten signature sticker */}
      <motion.span
        initial={false}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ delay: 1.3, type: "spring", stiffness: 180, damping: 12 }}
        className="pointer-events-none absolute -right-4 -top-5 hidden select-none font-signature text-3xl italic text-accent-cyan drop-shadow-[0_0_12px_rgba(34,211,238,0.35)] sm:-right-8 sm:-top-7 sm:block sm:text-4xl"
      >
        <span className="mr-1 text-accent-fuchsia">~</span>
        {name}
        <span className="ml-1 text-accent-fuchsia">/</span>
      </motion.span>
    </span>
  );
}
