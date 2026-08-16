"use client";

import { useEffect, useState } from "react";
import { FiPlus, FiTrash2, FiChevronUp, FiChevronDown, FiEdit2 } from "react-icons/fi";
import { Field, Input, Textarea, Checkbox } from "@/components/admin/FormControls";
import ImageUploader from "@/components/admin/ImageUploader";

type Project = {
  id: string;
  title: string;
  client: string | null;
  url: string | null;
  imageUrl: string | null;
  description: string;
  tags: string;
  featured: boolean;
  order: number;
};

const EMPTY: Omit<Project, "id" | "order"> = {
  title: "",
  client: null,
  url: null,
  imageUrl: null,
  description: "",
  tags: "",
  featured: false,
};

export default function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<typeof EMPTY>(EMPTY);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    fetch("/api/admin/projects")
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startNew() {
    setDraft(EMPTY);
    setEditingId("new");
  }

  function startEdit(item: Project) {
    setDraft({
      title: item.title,
      client: item.client,
      url: item.url,
      imageUrl: item.imageUrl,
      description: item.description,
      tags: item.tags,
      featured: item.featured,
    });
    setEditingId(item.id);
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editingId === "new") {
        const res = await fetch("/api/admin/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const created = await res.json();
        setItems((prev) => [...prev, created]);
      } else if (editingId) {
        const res = await fetch(`/api/admin/projects/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const updated = await res.json();
        setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      }
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  async function move(index: number, dir: -1 | 1) {
    const next = [...items];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    await fetch("/api/admin/projects/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((i) => i.id) }),
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">
            Your freelance clients and product work, shown as cards.
          </p>
        </div>
        <button
          onClick={startNew}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
        >
          <FiPlus /> Add project
        </button>
      </div>

      {editingId && (
        <div className="mt-6 rounded-2xl border border-accent-violet/40 bg-white/[0.03] p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">
            {editingId === "new" ? "New project" : "Edit project"}
          </h2>

          <ImageUploader
            value={draft.imageUrl}
            onChange={(url) => setDraft({ ...draft, imageUrl: url })}
            label="Project image"
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <Input value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
            </Field>
            <Field label="Client name (optional)">
              <Input
                value={draft.client ?? ""}
                onChange={(v) => setDraft({ ...draft, client: v || null })}
              />
            </Field>
            <Field label="Live URL (optional)">
              <Input
                value={draft.url ?? ""}
                onChange={(v) => setDraft({ ...draft, url: v || null })}
              />
            </Field>
            <Field label="Tags (comma separated)">
              <Input
                value={draft.tags}
                onChange={(v) => setDraft({ ...draft, tags: v })}
                placeholder="Website, Fintech, Mobile"
              />
            </Field>
          </div>

          <Field label="Description" className="mt-4">
            <Textarea
              rows={3}
              value={draft.description}
              onChange={(v) => setDraft({ ...draft, description: v })}
            />
          </Field>

          <div className="mt-4">
            <Checkbox
              checked={draft.featured}
              onChange={(v) => setDraft({ ...draft, featured: v })}
              label="Feature this project (highlighted badge)"
            />
          </div>

          <div className="mt-5 flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => setEditingId(null)}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && items.length === 0 && (
          <p className="text-sm text-slate-500">No projects yet.</p>
        )}
        {items.map((item, i) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
          >
            <div>
              <p className="font-semibold text-white">
                {item.title} {item.featured && <span className="text-accent-cyan">★</span>}
              </p>
              <p className="mt-1 text-sm text-slate-400 line-clamp-2">
                {item.description}
              </p>
            </div>
            <div className="flex flex-none items-center gap-1">
              <button
                onClick={() => move(i, -1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
              >
                <FiChevronUp size={16} />
              </button>
              <button
                onClick={() => move(i, 1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
              >
                <FiChevronDown size={16} />
              </button>
              <button
                onClick={() => startEdit(item)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
              >
                <FiEdit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-red-400"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
