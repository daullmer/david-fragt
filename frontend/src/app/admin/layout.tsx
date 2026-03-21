"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAuthMe, authLogout } from "@/lib/api";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  // Login page doesn't need auth check
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setAuthenticated(true); // Skip check for login page
      return;
    }

    getAuthMe()
      .then((me) => {
        if (!me.authenticated) {
          router.replace("/admin/login");
        } else {
          setAuthenticated(true);
        }
      })
      .catch(() => {
        router.replace("/admin/login");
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Laden…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-6">
          <Link
            href="/admin"
            className="text-lg font-bold text-indigo-600 dark:text-indigo-400"
          >
            Admin
          </Link>
          <Link
            href="/admin/fragen"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Fragen
          </Link>
          <Link
            href="/admin/kategorien"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Kategorien
          </Link>
          <Link
            href="/admin/moderation"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Moderation
          </Link>
          <Link
            href="/admin/passkeys"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            🔐 Passkeys
          </Link>
          <Link
            href="/admin/daten"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            💾 Daten
          </Link>
          <div className="flex-1" />
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-indigo-600 transition-colors"
          >
            ← Zur App
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 transition-colors"
          >
            Abmelden
          </button>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
