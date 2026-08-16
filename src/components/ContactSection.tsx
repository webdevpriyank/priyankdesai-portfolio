"use client";

import { useState } from "react";
import { FiMail, FiPhone, FiMapPin, FiSend, FiCheck } from "react-icons/fi";
import Reveal from "./Reveal";

export default function ContactSection({
  email,
  phone,
  location,
}: {
  email: string;
  phone: string;
  location: string;
}) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="relative py-28">
      <div className="section-container">
        <div className="grid gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent-cyan">
              Get in touch
            </p>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Let&apos;s build something{" "}
              <span className="text-gradient">great together</span>
            </h2>
            <p className="mt-5 max-w-md text-slate-400">
              Have a product to build, a team that needs direction, or a freelance
              project in mind? I&apos;d love to hear about it.
            </p>

            <div className="mt-10 space-y-5">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-4 text-slate-300 transition hover:text-white"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-accent-cyan">
                  <FiMail />
                </span>
                {email}
              </a>
              <a
                href={`tel:${phone}`}
                className="flex items-center gap-4 text-slate-300 transition hover:text-white"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-accent-cyan">
                  <FiPhone />
                </span>
                {phone}
              </a>
              <div className="flex items-center gap-4 text-slate-300">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-accent-cyan">
                  <FiMapPin />
                </span>
                {location}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl bg-glass p-6 sm:p-8"
            >
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-violet"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-violet"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-violet"
                  placeholder="Tell me about your project..."
                />
              </div>
              <button
                type="submit"
                disabled={status === "sending"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {status === "sent" ? (
                  <>
                    <FiCheck /> Message sent!
                  </>
                ) : (
                  <>
                    <FiSend />
                    {status === "sending" ? "Sending..." : "Send message"}
                  </>
                )}
              </button>
              {status === "error" && (
                <p className="text-center text-xs text-red-400">
                  Something went wrong. Please try emailing directly.
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
