"use client";

import { useEffect, useState } from "react";
import { FiPlus, FiTrash2, FiChevronUp, FiChevronDown, FiEdit2 } from "react-icons/fi";
import { Field, Input, Textarea, Checkbox } from "@/components/admin/FormControls";

type Experience = {
  id: string;
  role: string;
  company: string;
  companyUrl: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
  description: string;
  order: number;
};

const EMPTY: Omit<Experience, "id" | "order"> = {
  role: "",
  company: "",
  companyUrl: null,
  location: null,
  startDate: "",
  endDate: null,
  current: false,
  description: "",
};

export default function ExperiencePage() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<typeof EMPTY>(EMPTY);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    fetch("/api/admin/experience")
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startNew() {
    setDraft(EMPTY);
    setEditingId("new");
  }

  function startEdit(item: Experience) {
    setDraft({
      role: item.role,
      company: item.company,
      companyUrl: item.companyUrl,
      location: item.location,
      startDate: item.startDate,
      endDate: item.endDate,
      current: item.current,
      description: item.description,
    });
    setEditingId(item.id);
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editingId === "new") {
        const res = await fetch("/api/admin/experience", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const created = await res.json();
        setItems((prev) => [...prev, created]);
      } else if (editingId) {
        const res = await fetch(`/api/admin/experience/${editingId}`, {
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
    if (!confirm("Delete this experience entry?")) return;
    await fetch(`/api/admin/experience/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  async function move(index: number, dir: -1 | 1) {
    const newItems = [...items];
    const target = index + dir;
    if (target < 0 || target >= newItems.length) return;
    [newItems[index], newItems[target]] = [newItems[target], newItems[index]];
    setItems(newItems);
    await fetch("/api/admin/experience/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: newItems.map((i) => i.id) }),
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Experience
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Shown as a timeline, ordered top to bottom.
          </p>
        </div>
        <button
          onClick={startNew}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
        >
          <FiPlus /> Add entry
        </button>
      </div>

      {editingId && (
        <div className="mt-6 rounded-2xl border border-accent-violet/40 bg-white/[0.03] p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">
            {editingId === "new" ? "New entry" : "Edit entry"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Role / title">
              <Input value={draft.role} onChange={(v) => setDraft({ ...draft, role: v })} />
            </Field>
            <Field label="Company">
              <Input
                value={draft.company}
                onChange={(v) => setDraft({ ...draft, company: v })}
              />
            </Field>
            <Field label="Company URL (optional)">
              <Input
                value={draft.companyUrl ?? ""}
                onChange={(v) => setDraft({ ...draft, companyUrl: v || null })}
              />
            </Field>
            <Field label="Location (optional)">
              <Input
                value={draft.location ?? ""}
                onChange={(v) => setDraft({ ...draft, location: v || null })}
              />
            </Field>
            <Field label="Start (e.g. 2024)">
              <Input
                value={draft.startDate}
                onChange={(v) => setDraft({ ...draft, startDate: v })}
              />
            </Field>
            <Field label="End (e.g. 2026, blank if current)">
              <Input
                value={draft.endDate ?? ""}
                onChange={(v) => setDraft({ ...draft, endDate: v || null })}
              />
            </Field>
          </div>
          <div className="mt-4">
            <Checkbox
              checked={draft.current}
              onChange={(v) => setDraft({ ...draft, current: v })}
              label="This is my current role"
            />
          </div>
          <Field label="Description" className="mt-4">
            <Textarea
              rows={3}
              value={draft.description}
              onChange={(v) => setDraft({ ...draft, description: v })}
            />
          </Field>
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

      <div className="mt-8 space-y-3">
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && items.length === 0 && (
          <p className="text-sm text-slate-500">No experience entries yet.</p>
        )}
        {items.map((item, i) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
          >
            <div>
              <p className="font-semibold text-white">{item.role}</p>
              <p className="text-sm text-slate-400">
                {item.company} · {item.startDate} —{" "}
                {item.current ? "Present" : item.endDate}
              </p>
            </div>
            <div className="flex flex-none items-center gap-1">
              <button
                onClick={() => move(i, -1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                aria-label="Move up"
              >
                <FiChevronUp size={16} />
              </button>
              <button
                onClick={() => move(i, 1)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                aria-label="Move down"
              >
                <FiChevronDown size={16} />
              </button>
              <button
                onClick={() => startEdit(item)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                aria-label="Edit"
              >
                <FiEdit2 size={16} />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-red-400"
                aria-label="Delete"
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
