"use client";

import { useEffect, useState } from "react";
import {
  listPasskeys,
  deletePasskey,
  getPasskeyRegisterOptions,
  completePasskeyRegister,
} from "@/lib/api";
import {
  startPasskeyRegistration,
  isPasskeySupported,
} from "@/lib/webauthn";
import UnavailableState from "@/components/UnavailableState";

interface PasskeyInfo {
  credentialId: string;
  label: string;
  createdAt: string;
  transports: string[];
}

export default function PasskeysPage() {
  const [passkeys, setPasskeys] = useState<PasskeyInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setPasskeySupported(isPasskeySupported());
    loadPasskeys();
  }, []);

  const loadPasskeys = async () => {
    setLoading(true);
    try {
      const keys = await listPasskeys();
      setPasskeys(keys);
      setLoadError("");
    } catch {
      setLoadError(
        "Die Passkeys konnten nicht geladen werden. Prüfe, ob das Backend läuft."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError("");
    setSuccess("");
    setRegistering(true);
    try {
      const options = await getPasskeyRegisterOptions();
      const credential = await startPasskeyRegistration(options);
      await completePasskeyRegister(credential, newLabel || "Passkey");
      setSuccess("Passkey erfolgreich registriert!");
      setNewLabel("");
      setShowRegister(false);
      await loadPasskeys();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        setError("Registrierung abgebrochen");
      } else {
        setError(e instanceof Error ? e.message : "Registrierung fehlgeschlagen");
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleDelete = async (credentialId: string) => {
    if (!confirm("Passkey wirklich löschen?")) return;
    setError("");
    try {
      await deletePasskey(credentialId);
      setPasskeys((prev) => prev.filter((p) => p.credentialId !== credentialId));
      setSuccess("Passkey gelöscht.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Passkey konnte nicht gelöscht werden"
      );
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      {loadError && !loading ? (
        <UnavailableState
          compact
          message={loadError}
          retryLabel="Passkeys neu laden"
          onRetry={loadPasskeys}
        />
      ) : null}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Passkeys ({passkeys.length})
        </h1>
        {passkeySupported && (
          <button
            onClick={() => setShowRegister(!showRegister)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
          >
            + Passkey registrieren
          </button>
        )}
      </div>

      {!passkeySupported && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-yellow-800">
            Dein Browser unterstützt keine Passkeys. Verwende Chrome, Safari oder Edge.
          </p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {showRegister && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-6 space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Registriere einen neuen Passkey (Touch ID, Face ID, Sicherheitsschlüssel).
          </p>
          <div className="flex gap-3">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Bezeichnung (z.B. MacBook Touch ID)"
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white"
            />
            <button
              onClick={handleRegister}
              disabled={registering}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-40"
            >
              {registering ? "Registrieren…" : "Registrieren"}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Laden…</p>
      ) : loadError ? null : passkeys.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Keine Passkeys registriert. Registriere einen Passkey, um dich ohne Passwort anmelden zu können.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {passkeys.map((pk) => (
            <div
              key={pk.credentialId}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex items-center justify-between"
            >
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  🔐 {pk.label}
                </p>
                <div className="flex gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  <span>Erstellt: {formatDate(pk.createdAt)}</span>
                  {pk.transports.length > 0 && (
                    <span>Transport: {pk.transports.join(", ")}</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(pk.credentialId)}
                className="px-3 py-1 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                Löschen
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
