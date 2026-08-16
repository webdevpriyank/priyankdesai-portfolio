"use client";

import { useEffect, useState } from "react";
import { FiCheck, FiTrash2, FiMail } from "react-icons/fi";

type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function MessagesPage() {
  const [items, setItems] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    fetch("/api/admin/messages")
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function toggleRead(msg: Message) {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !msg.read }),
    });
    const updated = await res.json();
    setItems((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">Messages</h1>
      <p className="mt-1 text-sm text-slate-500">
        Submissions from your site&apos;s contact form.
      </p>

      <div className="mt-8 space-y-3">
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && items.length === 0 && (
          <p className="text-sm text-slate-500">No messages yet.</p>
        )}
        {items.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-2xl border p-5 ${
              msg.read
                ? "border-white/10 bg-white/[0.02]"
                : "border-accent-violet/40 bg-white/[0.04]"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-white">
                  {msg.name}{" "}
                  <span className="font-normal text-slate-500">
                    &lt;{msg.email}&gt;
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {new Date(msg.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => toggleRead(msg)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
                  aria-label={msg.read ? "Mark unread" : "Mark read"}
                >
                  {msg.read ? <FiCheck size={16} /> : <FiMail size={16} />}
                </button>
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-red-400"
                  aria-label="Delete"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">
              {msg.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
