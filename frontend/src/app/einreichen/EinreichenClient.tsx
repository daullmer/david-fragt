"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Category } from "@/lib/types";
import { getCategories, submitQuestion } from "@/lib/api";

export default function EinreichenClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [text, setText] = useState("");
  const [faq, setFaq] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !categoryId) return;

    setSubmitting(true);
    setError(null);
    try {
      await submitQuestion(text.trim(), categoryId, faq.trim() || undefined);
      setSuccess(true);
      setText("");
      setFaq("");
    } catch {
      setError("Einreichen fehlgeschlagen. Bitte versuche es erneut.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: "#f7f3ef" }}>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light" style={{ color: "#4a4545" }}>
            Frage einreichen
          </h1>
          <Link
            href="/"
            className="text-sm transition-opacity hover:opacity-70"
            style={{ color: "#9a9090" }}
          >
            ← Zurück
          </Link>
        </div>

        {success ? (
          <div className="rounded-2xl p-6 text-center" style={{ backgroundColor: "#d8e8d8" }}>
            <p className="text-lg font-medium" style={{ color: "#405c40" }}>
              Danke! Deine Frage wurde eingereicht.
            </p>
            <p className="text-sm mt-2" style={{ color: "#5a7a5a" }}>
              Sie wird nach der Moderation veröffentlicht.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-4 px-4 py-2 rounded-full text-sm font-medium transition-opacity hover:opacity-80"
              style={{ backgroundColor: "#5c4040", color: "#f7f3ef" }}
            >
              Noch eine Frage einreichen
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium mb-2"
                style={{ color: "#5a5555" }}
              >
                Kategorie
              </label>
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border px-4 py-2.5"
                style={{ borderColor: "#d8d0c8", backgroundColor: "#fff", color: "#4a4545" }}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="question"
                className="block text-sm font-medium mb-2"
                style={{ color: "#5a5555" }}
              >
                Deine Frage
              </label>
              <textarea
                id="question"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Was würdest du tun, wenn…?"
                rows={4}
                maxLength={500}
                required
                className="w-full rounded-xl border px-4 py-2.5 resize-none placeholder:text-gray-400"
                style={{ borderColor: "#d8d0c8", backgroundColor: "#fff", color: "#4a4545" }}
              />
              <p className="text-xs mt-1 text-right" style={{ color: "#b0a8a0" }}>
                {text.length}/500
              </p>
            </div>

            <div>
              <label
                htmlFor="faq"
                className="block text-sm font-medium mb-2"
                style={{ color: "#5a5555" }}
              >
                Zusatzinfo (optional)
              </label>
              <textarea
                id="faq"
                value={faq}
                onChange={(e) => setFaq(e.target.value)}
                placeholder="Hintergrundinfos, Kontext oder weiterführende Gedanken…"
                rows={4}
                maxLength={2000}
                className="w-full rounded-xl border px-4 py-2.5 resize-none placeholder:text-gray-400"
                style={{ borderColor: "#d8d0c8", backgroundColor: "#fff", color: "#4a4545" }}
              />
              <p className="text-xs mt-1 text-right" style={{ color: "#b0a8a0" }}>
                {faq.length}/2000
              </p>
            </div>

            {error && (
              <p className="text-sm" style={{ color: "#a04040" }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="w-full px-6 py-3 rounded-full font-medium transition-opacity disabled:opacity-40 hover:opacity-80"
              style={{ backgroundColor: "#5c4040", color: "#f7f3ef" }}
            >
              {submitting ? "Wird eingereicht…" : "Frage einreichen"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
