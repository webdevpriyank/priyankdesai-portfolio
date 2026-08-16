"use client";

import { useEffect, useState } from "react";
import {
  FiPlus,
  FiTrash2,
  FiChevronUp,
  FiChevronDown,
  FiEdit2,
  FiCheck,
  FiX,
} from "react-icons/fi";
import { Input } from "@/components/admin/FormControls";

type Skill = { id: string; name: string; level: number; order: number };
type Category = { id: string; name: string; order: number; skills: Skill[] };

export default function SkillsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryNameDraft, setCategoryNameDraft] = useState("");
  const [newSkillDrafts, setNewSkillDrafts] = useState<Record<string, { name: string; level: number }>>({});
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillDraft, setSkillDraft] = useState<{ name: string; level: number }>({
    name: "",
    level: 80,
  });

  function load() {
    setLoading(true);
    fetch("/api/admin/skills/categories")
      .then((r) => r.json())
      .then(setCategories)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function addCategory() {
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/skills/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName }),
    });
    const created = await res.json();
    setCategories((prev) => [...prev, { ...created, skills: [] }]);
    setNewCategoryName("");
  }

  async function saveCategoryName(id: string) {
    const res = await fetch(`/api/admin/skills/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: categoryNameDraft }),
    });
    const updated = await res.json();
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: updated.name } : c))
    );
    setEditingCategoryId(null);
  }

  async function deleteCategory(id: string) {
    if (!confirm("Delete this category and all its skills?")) return;
    await fetch(`/api/admin/skills/categories/${id}`, { method: "DELETE" });
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  async function moveCategory(index: number, dir: -1 | 1) {
    const next = [...categories];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setCategories(next);
    await fetch("/api/admin/skills/categories/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((c) => c.id) }),
    });
  }

  async function addSkill(categoryId: string) {
    const draft = newSkillDrafts[categoryId];
    if (!draft?.name.trim()) return;
    const res = await fetch("/api/admin/skills/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, categoryId }),
    });
    const created = await res.json();
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId ? { ...c, skills: [...c.skills, created] } : c
      )
    );
    setNewSkillDrafts((prev) => ({ ...prev, [categoryId]: { name: "", level: 80 } }));
  }

  async function saveSkill(categoryId: string, skillId: string) {
    const res = await fetch(`/api/admin/skills/items/${skillId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(skillDraft),
    });
    const updated = await res.json();
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? { ...c, skills: c.skills.map((s) => (s.id === skillId ? updated : s)) }
          : c
      )
    );
    setEditingSkillId(null);
  }

  async function deleteSkill(categoryId: string, skillId: string) {
    await fetch(`/api/admin/skills/items/${skillId}`, { method: "DELETE" });
    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? { ...c, skills: c.skills.filter((s) => s.id !== skillId) }
          : c
      )
    );
  }

  async function moveSkill(categoryId: string, index: number, dir: -1 | 1) {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== categoryId) return c;
        const skills = [...c.skills];
        const target = index + dir;
        if (target < 0 || target >= skills.length) return c;
        [skills[index], skills[target]] = [skills[target], skills[index]];
        fetch("/api/admin/skills/items/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: skills.map((s) => s.id) }),
        });
        return { ...c, skills };
      })
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">Skills</h1>
      <p className="mt-1 text-sm text-slate-500">
        Organize skills into categories with a proficiency level (0–100).
      </p>

      <div className="mt-6 flex gap-3">
        <Input
          value={newCategoryName}
          onChange={setNewCategoryName}
          placeholder="New category name, e.g. Frontend"
        />
        <button
          onClick={addCategory}
          className="flex flex-none items-center gap-2 rounded-xl bg-gradient-to-r from-accent-violet to-accent-cyan px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
        >
          <FiPlus /> Add category
        </button>
      </div>

      {loading && <p className="mt-6 text-sm text-slate-500">Loading...</p>}

      <div className="mt-8 space-y-6">
        {categories.map((cat, ci) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-white/10 bg-white/[0.02] p-6"
          >
            <div className="flex items-center justify-between">
              {editingCategoryId === cat.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <Input value={categoryNameDraft} onChange={setCategoryNameDraft} />
                  <button
                    onClick={() => saveCategoryName(cat.id)}
                    className="rounded-lg p-2 text-emerald-400 hover:bg-white/5"
                  >
                    <FiCheck size={16} />
                  </button>
                  <button
                    onClick={() => setEditingCategoryId(null)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-white/5"
                  >
                    <FiX size={16} />
                  </button>
                </div>
              ) : (
                <h2 className="font-display text-base font-semibold text-white">
                  {cat.name}
                </h2>
              )}

              <div className="flex flex-none items-center gap-1">
                <button
                  onClick={() => moveCategory(ci, -1)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                >
                  <FiChevronUp size={16} />
                </button>
                <button
                  onClick={() => moveCategory(ci, 1)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                >
                  <FiChevronDown size={16} />
                </button>
                <button
                  onClick={() => {
                    setEditingCategoryId(cat.id);
                    setCategoryNameDraft(cat.name);
                  }}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                >
                  <FiEdit2 size={16} />
                </button>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-red-400"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {cat.skills.map((skill, si) =>
                editingSkillId === skill.id ? (
                  <div
                    key={skill.id}
                    className="flex items-center gap-2 rounded-xl bg-black/20 p-2"
                  >
                    <Input
                      value={skillDraft.name}
                      onChange={(v) => setSkillDraft({ ...skillDraft, name: v })}
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={skillDraft.level}
                      onChange={(e) =>
                        setSkillDraft({ ...skillDraft, level: Number(e.target.value) })
                      }
                      className="w-20 rounded-lg border border-white/10 bg-black/20 px-2 py-2 text-sm text-white outline-none"
                    />
                    <button
                      onClick={() => saveSkill(cat.id, skill.id)}
                      className="rounded-lg p-2 text-emerald-400 hover:bg-white/5"
                    >
                      <FiCheck size={16} />
                    </button>
                    <button
                      onClick={() => setEditingSkillId(null)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-white/5"
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                ) : (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between rounded-xl bg-black/10 px-4 py-2.5"
                  >
                    <span className="text-sm text-slate-200">
                      {skill.name}{" "}
                      <span className="text-slate-500">· {skill.level}%</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveSkill(cat.id, si, -1)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white"
                      >
                        <FiChevronUp size={14} />
                      </button>
                      <button
                        onClick={() => moveSkill(cat.id, si, 1)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white"
                      >
                        <FiChevronDown size={14} />
                      </button>
                      <button
                        onClick={() => {
                          setEditingSkillId(skill.id);
                          setSkillDraft({ name: skill.name, level: skill.level });
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteSkill(cat.id, skill.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-red-400"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <Input
                value={newSkillDrafts[cat.id]?.name ?? ""}
                onChange={(v) =>
                  setNewSkillDrafts((prev) => ({
                    ...prev,
                    [cat.id]: { name: v, level: prev[cat.id]?.level ?? 80 },
                  }))
                }
                placeholder="New skill name"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={newSkillDrafts[cat.id]?.level ?? 80}
                onChange={(e) =>
                  setNewSkillDrafts((prev) => ({
                    ...prev,
                    [cat.id]: {
                      name: prev[cat.id]?.name ?? "",
                      level: Number(e.target.value),
                    },
                  }))
                }
                className="w-20 flex-none rounded-xl border border-white/10 bg-black/20 px-2 text-sm text-white outline-none"
              />
              <button
                onClick={() => addSkill(cat.id)}
                className="flex flex-none items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                <FiPlus size={14} /> Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
