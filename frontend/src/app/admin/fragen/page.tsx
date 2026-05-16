"use client";

import { useEffect, useState } from "react";
import { Category, Question } from "@/lib/types";
import {
  getAdminQuestions,
  getCategories,
  deleteQuestion,
  createQuestion,
  updateQuestion,
} from "@/lib/api";
import MarkdownEditor from "@/components/MarkdownEditor";
import MarkdownContent from "@/components/MarkdownContent";
import Toast from "@/components/Toast";
import { useToast } from "@/lib/useToast";
import UnavailableState from "@/components/UnavailableState";

export default function FragenPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editFaq, setEditFaq] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editStatus, setEditStatus] = useState<string>("PUBLISHED");
  const [showCreate, setShowCreate] = useState(false);
  const [newText, setNewText] = useState("");
  const [newFaq, setNewFaq] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const { toast, show } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [q, c] = await Promise.all([getAdminQuestions(), getCategories()]);
      setQuestions(q);
      setCategories(c);
      if (c.length > 0 && !newCategoryId) setNewCategoryId(c[0].id);
      setLoadError(null);
    } catch {
      setLoadError(
        "Fragen und Kategorien konnten nicht geladen werden. Prüfe, ob das Backend läuft."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = questions.filter((q) => {
    if (filter !== "ALL" && q.status !== filter) return false;
    if (categoryFilter === "NONE" && q.categoryId && categories.some((c) => c.id === q.categoryId)) return false;
    if (categoryFilter !== "ALL" && categoryFilter !== "NONE" && q.categoryId !== categoryFilter) return false;
    return true;
  });

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "—";

  const handleDelete = async (id: string) => {
    if (!confirm("Frage wirklich löschen?")) return;
    try {
      await deleteQuestion(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      show("Frage gelöscht.");
    } catch {
      show("Fehler beim Löschen.", "error");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim() || !newCategoryId) return;
    try {
      const created = await createQuestion(newText.trim(), newCategoryId);
      if (newFaq.trim()) {
        const updated = await updateQuestion(created.id, {
          text: created.text,
          categoryId: created.categoryId,
          status: created.status,
          faq: newFaq.trim(),
        } as Partial<Question>);
        setQuestions((prev) => [updated, ...prev]);
      } else {
        setQuestions((prev) => [created, ...prev]);
      }
      setNewText("");
      setNewFaq("");
      setShowCreate(false);
      show("Frage erstellt.");
    } catch {
      show("Fehler beim Erstellen.", "error");
    }
  };

  const startEdit = (q: Question) => {
    setEditing(q.id);
    setEditText(q.text);
    setEditFaq(q.faq || "");
    setEditCategoryId(q.categoryId);
    setEditStatus(q.status);
  };

  const handleUpdate = async (id: string) => {
    try {
      const updated = await updateQuestion(id, {
        text: editText,
        categoryId: editCategoryId,
        status: editStatus as Question["status"],
        faq: editFaq.trim() || null,
      } as Partial<Question>);
      setQuestions((prev) => prev.map((q) => (q.id === id ? updated : q)));
      setEditing(null);
      show("Änderungen gespeichert.");
    } catch {
      show("Fehler beim Speichern.", "error");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Fragen ({filtered.length})
        </h1>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white"
          >
            <option value="ALL">Alle Kategorien</option>
            <option value="NONE">Ohne Kategorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white"
          >
            <option value="ALL">Alle Status</option>
            <option value="PUBLISHED">Veröffentlicht</option>
            <option value="PENDING">Ausstehend</option>
            <option value="REJECTED">Abgelehnt</option>
          </select>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
          >
            + Neue Frage
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6 space-y-3"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Neue Frage …"
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
              required
            />
            <select
              value={newCategoryId}
              onChange={(e) => setNewCategoryId(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              Zusatzinfo / FAQ (Markdown, optional)
            </label>
            <MarkdownEditor
              value={newFaq}
              onChange={setNewFaq}
              rows={4}
              placeholder="Hintergrundinfos zur Frage…"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
            >
              Erstellen
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Laden…</p>
      ) : loadError ? (
        <UnavailableState
          compact
          message={loadError}
          retryLabel="Erneut laden"
          onRetry={load}
        />
      ) : filtered.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">Keine Fragen.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <div
              key={q.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-4"
            >
              {editing === q.id ? (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Zusatzinfo / FAQ (Markdown)
                    </label>
                    <MarkdownEditor
                      value={editFaq}
                      onChange={setEditFaq}
                      rows={6}
                      placeholder="Hintergrundinfos zur Frage…"
                    />
                    {editFaq.trim() && (
                      <div className="mt-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm text-gray-700 dark:text-gray-300">
                        <p className="text-xs font-medium text-gray-400 mb-2">Vorschau:</p>
                        <MarkdownContent content={editFaq} />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={editCategoryId}
                      onChange={(e) => setEditCategoryId(e.target.value)}
                      className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon} {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    >
                      <option value="PUBLISHED">Veröffentlicht</option>
                      <option value="PENDING">Ausstehend</option>
                      <option value="REJECTED">Abgelehnt</option>
                    </select>
                    <button
                      onClick={() => handleUpdate(q.id)}
                      className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                    >
                      Speichern
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                      Abbrechen
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 dark:text-white font-medium">
                      {q.text}
                    </p>
                    <div className="flex gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>{categoryName(q.categoryId)}</span>
                      <span
                        className={
                          q.status === "PUBLISHED"
                            ? "text-green-600"
                            : q.status === "PENDING"
                              ? "text-yellow-600"
                              : "text-red-600"
                        }
                      >
                        {q.status}
                      </span>
                      {q.faq && (
                        <button
                          onClick={() =>
                            setExpandedFaq(expandedFaq === q.id ? null : q.id)
                          }
                          className="text-indigo-500 hover:text-indigo-700"
                        >
                          {expandedFaq === q.id ? "▼ FAQ" : "▶ FAQ"}
                        </button>
                      )}
                    </div>
                    {expandedFaq === q.id && q.faq && (
                      <div className="mt-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm text-gray-700 dark:text-gray-300">
                        <MarkdownContent content={q.faq} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
                    {q.status === "PUBLISHED" && (
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/frage/${q.id}`;
                          navigator.clipboard.writeText(url);
                          show("Link kopiert!");
                        }}
                        className="px-3 py-1 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Link kopieren"
                      >
                        🔗 Link
                      </button>
                    )}
                    <button
                      onClick={() => startEdit(q)}
                      className="px-3 py-1 text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                    >
                      Bearbeiten
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="px-3 py-1 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      Löschen
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </div>
  );
}
