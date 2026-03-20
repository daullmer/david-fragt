import Link from "next/link";

export default function AdminPage() {
  const cards = [
    {
      title: "Fragen",
      description: "Alle Fragen verwalten, bearbeiten und löschen.",
      href: "/admin/fragen",
      icon: "❓",
    },
    {
      title: "Kategorien",
      description: "Kategorien erstellen und bearbeiten.",
      href: "/admin/kategorien",
      icon: "📂",
    },
    {
      title: "Moderation",
      description: "Eingereichte Fragen prüfen und freigeben.",
      href: "/admin/moderation",
      icon: "✅",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Dashboard
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 hover:shadow-lg transition-shadow"
          >
            <div className="text-3xl mb-3">{card.icon}</div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {card.title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {card.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
