"use client";

import { useEffect, useState } from "react";
import { Category } from "@/lib/types";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/api";
import Toast from "@/components/Toast";
import { useToast } from "@/lib/useToast";
import UnavailableState from "@/components/UnavailableState";

export default function KategorienPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editSort, setEditSort] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newIcon, setNewIcon] = useState("");
  const [newSort, setNewSort] = useState(0);
  const { toast, show } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setCategories(await getCategories());
      setLoadError(null);
    } catch {
      setLoadError(
        "Die Kategorien konnten nicht geladen werden. Prüfe, ob das Backend läuft."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSlug.trim()) return;
    try {
      const created = await createCategory({
        name: newName.trim(),
        slug: newSlug.trim(),
        description: newDesc.trim(),
        icon: newIcon.trim() || undefined,
        sortOrder: newSort,
      });
      setCategories((prev) => [...prev, created]);
      setNewName("");
      setNewSlug("");
      setNewDesc("");
      setNewIcon("");
      setNewSort(0);
      setShowCreate(false);
      show("Kategorie erstellt.");
    } catch {
      show("Fehler beim Erstellen.", "error");
    }
  };

  const startEdit = (c: Category) => {
    setEditing(c.id);
    setEditName(c.name);
    setEditSlug(c.slug);
    setEditDesc(c.description);
    setEditIcon(c.icon ?? "");
    setEditSort(c.sortOrder);
  };

  const handleUpdate = async (id: string) => {
    try {
      const updated = await updateCategory(id, {
        name: editName,
        slug: editSlug,
        description: editDesc,
        icon: editIcon || null,
        sortOrder: editSort,
      } as Partial<Category>);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditing(null);
      show("Änderungen gespeichert.");
    } catch {
      show("Fehler beim Speichern.", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Kategorie wirklich löschen?")) return;
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      show("Kategorie gelöscht.");
    } catch {
      show("Fehler beim Löschen.", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Kategorien ({categories.length})
        </h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
        >
          + Neue Kategorie
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name"
              required
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="Slug"
              required
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
          </div>
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Beschreibung"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
          />
          <div className="flex gap-3">
            <input
              type="text"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              placeholder="Icon (Emoji)"
              className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
            <input
              type="number"
              value={newSort}
              onChange={(e) => setNewSort(Number(e.target.value))}
              placeholder="Sortierung"
              className="w-24 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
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
          retryLabel="Kategorien neu laden"
          onRetry={load}
        />
      ) : categories.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">
          Keine Kategorien vorhanden.
        </p>
      ) : (
        <div className="space-y-3">
          {categories.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-4"
            >
              {editing === c.id ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={editSlug}
                      onChange={(e) => setEditSlug(e.target.value)}
                      className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={editIcon}
                      onChange={(e) => setEditIcon(e.target.value)}
                      className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                    <input
                      type="number"
                      value={editSort}
                      onChange={(e) => setEditSort(Number(e.target.value))}
                      className="w-24 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                    <button
                      onClick={() => handleUpdate(c.id)}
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
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {c.icon} {c.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      /{c.slug} · {c.description}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
                    <button
                      onClick={() => startEdit(c)}
                      className="px-3 py-1 text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                    >
                      Bearbeiten
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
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
