"use client";

import { useState, useRef } from "react";
import { exportData, importData, resetDatabase } from "@/lib/api";

export default function DatenPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showStatus = (msg: string) => {
    setStatus(msg);
    setError(null);
    setTimeout(() => setStatus(null), 5000);
  };

  const showError = (msg: string) => {
    setError(msg);
    setStatus(null);
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const data = await exportData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `david-fragt-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showStatus(
        `Export abgeschlossen: ${data.questions.length} Fragen, ${data.categories.length} Kategorien`
      );
    } catch (e) {
      showError("Export fehlgeschlagen: " + (e instanceof Error ? e.message : "Unbekannter Fehler"));
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.questions && !data.categories) {
        showError("Ungültige Datei: Es müssen 'questions' oder 'categories' enthalten sein.");
        return;
      }

      const result = await importData(data);
      showStatus(
        `Import abgeschlossen: ${result.categoriesImported} Kategorien, ${result.questionsImported} Fragen importiert`
      );
    } catch (e) {
      showError("Import fehlgeschlagen: " + (e instanceof Error ? e.message : "Ungültige JSON-Datei"));
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    setLoading(true);
    try {
      const result = await resetDatabase();
      showStatus(
        `Datenbank zurückgesetzt: ${result.questionsDeleted} Fragen, ${result.categoriesDeleted} Kategorien gelöscht`
      );
    } catch (e) {
      showError("Reset fehlgeschlagen: " + (e instanceof Error ? e.message : "Unbekannter Fehler"));
    } finally {
      setLoading(false);
      setConfirmReset(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Daten verwalten
      </h1>

      {status && (
        <div className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-sm">
          {status}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Export */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            📦 Export
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Alle Fragen und Kategorien als JSON-Datei herunterladen.
          </p>
          <button
            onClick={handleExport}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Exportiere…" : "Daten exportieren"}
          </button>
        </div>

        {/* Import */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            📥 Import
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Fragen und Kategorien aus einer JSON-Datei importieren. Bestehende Daten bleiben erhalten.
          </p>
          <label className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors cursor-pointer">
            {loading ? "Importiere…" : "JSON-Datei auswählen"}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              disabled={loading}
              className="hidden"
            />
          </label>
        </div>

        {/* Reset */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 border-2 border-red-200 dark:border-red-800">
          <h2 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">
            🗑️ Datenbank zurücksetzen
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Alle Fragen und Kategorien unwiderruflich löschen. Erstelle vorher einen Export!
          </p>
          {confirmReset ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-red-600 dark:text-red-400 font-medium">
                Wirklich alles löschen?
              </span>
              <button
                onClick={handleReset}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {loading ? "Lösche…" : "Ja, alles löschen"}
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
              >
                Abbrechen
              </button>
            </div>
          ) : (
            <button
              onClick={handleReset}
              disabled={loading}
              className="px-4 py-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-lg text-sm hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50"
            >
              Datenbank zurücksetzen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
