"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Category } from "@/lib/types";
import { getCategories, submitQuestion } from "@/lib/api";
import UnavailableState from "@/components/UnavailableState";

export default function EinreichenClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [text, setText] = useState("");
  const [faq, setFaq] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadCategories = () => {
    getCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
        setLoadError(null);
      })
      .catch(() => {
        setLoadError(
          "Die Kategorien konnten nicht geladen werden. Ohne Backend kannst du keine Frage einreichen."
        );
      });
  };

  useEffect(() => {
    loadCategories();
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
      setError(
        "Einreichen fehlgeschlagen. Das Backend ist vermutlich nicht erreichbar."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <UnavailableState
        message={loadError}
        retryLabel="Kategorien neu laden"
        onRetry={loadCategories}
        homeLink
      />
    );
  }

  return (
    <div className="min-h-screen p-6 bg-background">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light text-foreground">
            Frage einreichen
          </h1>
          <Link
            href="/"
            className="text-sm transition-opacity hover:opacity-70 text-muted"
          >
            ← Zurück
          </Link>
        </div>

        {success ? (
          <div className="rounded-2xl p-6 text-center bg-success-bg">
            <p className="text-lg font-medium text-success-text">
              Danke! Deine Frage wurde eingereicht.
            </p>
            <p className="text-sm mt-2 text-success-muted">
              Sie wird nach der Moderation veröffentlicht.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-4 px-4 py-2 rounded-full text-sm font-medium transition-opacity hover:opacity-80 bg-accent-dark text-background"
            >
              Noch eine Frage einreichen
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium mb-2 text-foreground"
              >
                Kategorie
              </label>
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={categories.length === 0}
                className="w-full rounded-xl border border-border-warm bg-white text-foreground px-4 py-2.5"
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
                className="block text-sm font-medium mb-2 text-foreground"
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
                className="w-full rounded-xl border border-border-warm bg-white text-foreground px-4 py-2.5 resize-none placeholder:text-gray-400"
              />
              <p className="text-xs mt-1 text-right text-muted-light">
                {text.length}/500
              </p>
            </div>

            <div>
              <label
                htmlFor="faq"
                className="block text-sm font-medium mb-2 text-foreground"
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
                className="w-full rounded-xl border border-border-warm bg-white text-foreground px-4 py-2.5 resize-none placeholder:text-gray-400"
              />
              <p className="text-xs mt-1 text-right text-muted-light">
                {faq.length}/2000
              </p>
            </div>

            {error && (
              <p className="text-sm text-error-text">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="w-full px-6 py-3 rounded-full font-medium transition-opacity disabled:opacity-40 hover:opacity-80 bg-accent-dark text-background"
            >
              {submitting ? "Wird eingereicht…" : "Frage einreichen"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
