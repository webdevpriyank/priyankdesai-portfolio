"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

// Section links are prefixed with "/" so they also work from /blog pages.
const LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.div
        className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-accent-violet via-fuchsia-400 to-accent-cyan"
        style={{ scaleX }}
      />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled ? "py-3" : "py-5"
        )}
      >
        <div className="section-container">
          <div
            className={cn(
              "flex items-center justify-between rounded-2xl px-5 py-3 transition-all duration-300",
              scrolled ? "bg-glass" : "bg-transparent"
            )}
          >
            <a
              href="/#top"
              className="font-creative text-lg font-bold tracking-tight text-white transition hover:text-gradient-animated"
            >
              {name.split(" ")[0]}
              <span className="text-gradient">.</span>
            </a>

            <nav className="hidden items-center gap-8 md:flex">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="/#contact"
                className="rounded-full bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent-violet/20 transition hover:brightness-110"
              >
                Let&apos;s talk
              </a>
            </nav>

            <button
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-white md:hidden"
              aria-label="Toggle menu"
            >
              <span className="relative block h-4 w-5">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-0.5 w-5 bg-white transition-transform",
                    open && "translate-y-[7px] rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-[7px] h-0.5 w-5 bg-white transition-opacity",
                    open && "opacity-0"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-[14px] h-0.5 w-5 bg-white transition-transform",
                    open && "-translate-y-[7px] -rotate-45"
                  )}
                />
              </span>
            </button>
          </div>

          {open && (
            <div className="mt-2 flex flex-col gap-1 rounded-2xl bg-glass p-3 md:hidden">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
