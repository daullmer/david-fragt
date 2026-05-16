"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAuthMe, authLogout } from "@/lib/api";
import UnavailableState from "@/components/UnavailableState";

const NAV_LINKS = [
  { href: "/admin/fragen", label: "Fragen" },
  { href: "/admin/kategorien", label: "Kategorien" },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/passkeys", label: "🔐 Passkeys" },
  { href: "/admin/daten", label: "💾 Daten" },
] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      return;
    }

    getAuthMe()
      .then((me) => {
        if (!me.authenticated) {
          router.replace("/admin/login");
        } else {
          setAuthenticated(true);
          setBackendUnavailable(false);
        }
      })
      .catch(() => {
        setBackendUnavailable(true);
      });
  }, [isLoginPage, router]);

  const handleLogout = async () => {
    await authLogout();
    router.replace("/admin/login");
  };

  // Login page gets rendered directly without the admin chrome
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Still checking auth
  if (authenticated === null) {
    if (backendUnavailable) {
      return (
        <UnavailableState
          message="Der Admin-Bereich kann das Backend nicht erreichen."
          retryLabel="Erneut prüfen"
          onRetry={() => window.location.reload()}
          homeLink
        />
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Laden…</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-gray-50 dark:bg-gray-900 pb-[env(safe-area-inset-bottom)]">
      <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#1f2937" media="(prefers-color-scheme: dark)" />
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        {/* Top bar */}
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link
            href="/admin"
            className="text-lg font-bold text-indigo-600 dark:text-indigo-400"
          >
            Admin
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6 flex-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`text-sm transition-colors ${
                  pathname === href
                    ? "text-indigo-600 dark:text-indigo-400 font-medium"
                    : "text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="flex-1" />
            <Link href="/" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
              ← Zur App
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-700 transition-colors"
            >
              Abmelden
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Menü"
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                  pathname === href
                    ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-medium"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="border-t border-gray-100 dark:border-gray-700 mt-2 pt-2 flex flex-col gap-1">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                ← Zur App
              </Link>
              <button
                onClick={() => { setMenuOpen(false); handleLogout(); }}
                className="px-3 py-2 rounded-lg text-sm text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Abmelden
              </button>
            </div>
          </div>
        )}
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
