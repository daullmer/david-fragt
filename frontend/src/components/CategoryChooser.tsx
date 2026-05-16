"use client";

import Link from "next/link";
import { Category } from "@/lib/types";
import { pastelColors } from "@/lib/colors";

interface CategoryChooserProps {
  categories: Category[];
  onSelect: (slug: string | null) => void;
}

export default function CategoryChooser({
  categories,
  onSelect,
}: CategoryChooserProps) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center px-6 py-12 overflow-y-auto bg-background">
      <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extralight tracking-tight mb-2 shrink-0 text-foreground">
        David fragt
      </h1>
      <p className="text-base sm:text-lg md:text-xl font-light mb-10 md:mb-16 shrink-0 text-muted">
        Wähle eine Kategorie
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 max-w-5xl w-full shrink-0">
        <button
          onClick={() => onSelect(null)}
          className="flex flex-col items-center justify-center p-6 sm:p-8 md:p-10 rounded-3xl transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-[0.98] bg-surface"
        >
          <span className="text-3xl sm:text-4xl md:text-5xl mb-3">🎲</span>
          <span className="text-sm sm:text-base md:text-lg font-medium text-foreground">
            Alle
          </span>
        </button>

        {categories.map((cat, i) => {
          const c = pastelColors[i % pastelColors.length];
          return (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.slug)}
              className="flex flex-col items-center justify-center p-6 sm:p-8 md:p-10 rounded-3xl transition-all duration-300 hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]"
              style={{ backgroundColor: c.bg }}
            >
              <span className="text-3xl sm:text-4xl md:text-5xl mb-3">
                {cat.icon || "💬"}
              </span>
              <span
                className="text-sm sm:text-base md:text-lg font-medium"
                style={{ color: c.text }}
              >
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 md:mt-16 flex gap-6 shrink-0">
        <Link
          href="/fragen"
          className="text-xs sm:text-sm transition-opacity hover:opacity-70 text-muted-light"
        >
          📋 Alle Fragen
        </Link>
        <Link
          href="/einreichen"
          className="text-xs sm:text-sm transition-opacity hover:opacity-70 text-muted-light"
        >
          ✍️ Frage einreichen
        </Link>
        <Link
          href="/admin"
          className="text-xs sm:text-sm transition-opacity hover:opacity-70 text-muted-light"
        >
          ⚙️ Admin
        </Link>
      </div>
    </div>
  );
}
