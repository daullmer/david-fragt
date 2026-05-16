"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getAuthMe,
  getAuthStatus,
  authPasswordLogin,
  getPasskeyLoginOptions,
  completePasskeyLogin,
  ApiError,
} from "@/lib/api";
import { startPasskeyLogin, isPasskeySupported } from "@/lib/webauthn";
import UnavailableState from "@/components/UnavailableState";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [hasPasskeys, setHasPasskeys] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  useEffect(() => {
    setPasskeySupported(isPasskeySupported());

    // Check if already logged in
    Promise.all([getAuthMe(), getAuthStatus()])
      .then(([me, status]) => {
        if (me.authenticated) {
          router.replace("/admin");
          return;
        }
        setHasPasskeys(status.hasPasskeys);
        setHasPassword(status.hasPassword);
        setBackendUnavailable(false);
      })
      .catch(() => {
        setBackendUnavailable(true);
      })
      .finally(() => setChecking(false));
  }, [router]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setError("");
    setLoading(true);
    try {
      const result = await authPasswordLogin(password);
      if (result.authenticated) {
        router.replace("/admin");
      }
    } catch (err) {
      const isNetworkError = err instanceof ApiError && err.status === null;
      setError(
        isNetworkError
          ? "Backend nicht erreichbar"
          : "Falsches Passwort"
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const options = await getPasskeyLoginOptions();
      const credential = await startPasskeyLogin(options);
      const result = await completePasskeyLogin(credential);
      if (result.authenticated) {
        router.replace("/admin");
      }
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        setError("Passkey-Anmeldung abgebrochen");
      } else {
        setError("Passkey-Anmeldung fehlgeschlagen");
      }
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Laden…</p>
      </div>
    );
  }

  if (backendUnavailable) {
    return (
      <UnavailableState
        message="Der Admin-Bereich ist gerade nicht erreichbar. Prüfe, ob das Backend läuft."
        retryLabel="Erneut prüfen"
        onRetry={() => window.location.reload()}
        homeLink
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
          <p className="text-sm text-gray-500 mt-1">David fragt</p>
        </div>

        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          {/* Passkey login */}
          {passkeySupported && hasPasskeys && (
            <button
              onClick={handlePasskeyLogin}
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-40"
            >
              {loading ? "Anmelden…" : "🔐 Mit Passkey anmelden"}
            </button>
          )}

          {/* Divider */}
          {passkeySupported && hasPasskeys && hasPassword && (
            <div className="flex items-center gap-3">
              <div className="flex-1 border-t border-gray-200" />
              <span className="text-xs text-gray-400">oder</span>
              <div className="flex-1 border-t border-gray-200" />
            </div>
          )}

          {/* Password login */}
          {hasPassword && (
            <form onSubmit={handlePasswordLogin} className="space-y-3">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passwort"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400"
                autoFocus={!hasPasskeys}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !password.trim()}
                className="w-full py-2.5 px-4 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-40"
              >
                {loading ? "Anmelden…" : "Anmelden"}
              </button>
            </form>
          )}

          {!hasPassword && !hasPasskeys && (
            <p className="text-sm text-gray-500 text-center py-4">
              Kein Login konfiguriert. Setze die Umgebungsvariable{" "}
              <code className="bg-gray-100 px-1 rounded text-xs">ADMIN_PASSWORD</code>{" "}
              im Backend.
            </p>
          )}

          {error && (
            <p className="text-sm text-red-600 text-center">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
