"use client";

import { useEffect, useState } from "react";
import ImageUploader from "@/components/admin/ImageUploader";
import { Field, Input, Textarea } from "@/components/admin/FormControls";

type Profile = {
  id?: string;
  name: string;
  title: string;
  tagline: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  avatarUrl: string | null;
  resumeUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  yearsActive: number;
};

const EMPTY: Profile = {
  name: "",
  title: "",
  tagline: "",
  bio: "",
  email: "",
  phone: "",
  location: "",
  avatarUrl: null,
  resumeUrl: null,
  githubUrl: null,
  linkedinUrl: null,
  twitterUrl: null,
  yearsActive: 2011,
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((r) => r.json())
      .then((data) => setProfile(data))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      setProfile(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">Profile</h1>
      <p className="mt-1 text-sm text-slate-500">
        This content powers the hero, about and contact sections of your site.
      </p>

      <form onSubmit={handleSave} className="mt-8 space-y-8">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">Basics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <Input value={profile.name} onChange={(v) => set("name", v)} />
            </Field>
            <Field label="Title / role">
              <Input value={profile.title} onChange={(v) => set("title", v)} />
            </Field>
          </div>
          <Field label="Tagline (shown under your headline)" className="mt-4">
            <Textarea
              rows={2}
              value={profile.tagline}
              onChange={(v) => set("tagline", v)}
            />
          </Field>
          <Field label="Bio (About section)" className="mt-4">
            <Textarea rows={6} value={profile.bio} onChange={(v) => set("bio", v)} />
          </Field>
          <Field label="Career started (year)" className="mt-4 max-w-xs">
            <Input
              type="number"
              value={String(profile.yearsActive)}
              onChange={(v) => set("yearsActive", Number(v) || 2011)}
            />
          </Field>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">Photo</h2>
          <ImageUploader
            value={profile.avatarUrl}
            onChange={(url) => set("avatarUrl", url)}
            label="Profile photo"
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Contact & links
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email">
              <Input value={profile.email} onChange={(v) => set("email", v)} />
            </Field>
            <Field label="Phone">
              <Input value={profile.phone} onChange={(v) => set("phone", v)} />
            </Field>
            <Field label="Location">
              <Input value={profile.location} onChange={(v) => set("location", v)} />
            </Field>
            <Field label="Resume URL (optional)">
              <Input
                value={profile.resumeUrl ?? ""}
                onChange={(v) => set("resumeUrl", v || null)}
              />
            </Field>
            <Field label="GitHub URL">
              <Input
                value={profile.githubUrl ?? ""}
                onChange={(v) => set("githubUrl", v || null)}
              />
            </Field>
            <Field label="LinkedIn URL">
              <Input
                value={profile.linkedinUrl ?? ""}
                onChange={(v) => set("linkedinUrl", v || null)}
              />
            </Field>
            <Field label="Twitter / X URL">
              <Input
                value={profile.twitterUrl ?? ""}
                onChange={(v) => set("twitterUrl", v || null)}
              />
            </Field>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          {saved && <span className="text-sm text-emerald-400">Saved ✓</span>}
        </div>
      </form>
    </div>
  );
}
