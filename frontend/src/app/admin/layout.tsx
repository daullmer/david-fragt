import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
          <div className="flex-1" />
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-indigo-600 transition-colors"
          >
            ← Zur App
          </Link>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
