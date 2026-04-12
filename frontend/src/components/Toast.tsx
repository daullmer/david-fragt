"use client";

import { ToastState } from "@/lib/useToast";

export default function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
        toast.type === "error"
          ? "bg-red-600 text-white"
          : "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
      }`}
    >
      {toast.message}
    </div>
  );
}
