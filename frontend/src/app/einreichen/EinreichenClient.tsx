"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Category } from "@/lib/types";
import { getCategories, submitQuestion } from "@/lib/api";

export default function EinreichenClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [text, setText] = useState("");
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
      await submitQuestion(text.trim(), categoryId);
      setSuccess(true);
      setText("");
    } catch {
      setError("Einreichen fehlgeschlagen. Bitte versuche es erneut.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            Frage einreichen
          </h1>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-indigo-600 transition-colors"
          >
            ← Zurück
          </Link>
        </div>

        {success ? (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 text-center">
            <p className="text-green-700 dark:text-green-300 text-lg font-medium">
              Danke! Deine Frage wurde eingereicht.
            </p>
            <p className="text-green-600 dark:text-green-400 text-sm mt-2">
              Sie wird nach der Moderation veröffentlicht.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-full text-sm hover:bg-indigo-700 transition-colors"
            >
              Noch eine Frage einreichen
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Kategorie
              </label>
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white"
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
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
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
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder:text-gray-400 resize-none"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">
                {text.length}/500
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {submitting ? "Wird eingereicht…" : "Frage einreichen"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

        {session && !success && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Kategorie
              </label>
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white"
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
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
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
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder:text-gray-400 resize-none"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">
                {text.length}/500
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {submitting ? "Wird eingereicht…" : "Frage einreichen"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
