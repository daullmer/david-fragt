"use client";

import { useRef, useCallback } from "react";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = "Markdown eingeben…",
  rows = 8,
  className = "",
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelection = useCallback(
    (before: string, after: string) => {
      const ta = textareaRef.current;
      if (!ta) return;

      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const selected = value.slice(start, end);
      const replacement = `${before}${selected}${after}`;
      const newValue =
        value.slice(0, start) + replacement + value.slice(end);
      onChange(newValue);

      // Restore cursor position
      requestAnimationFrame(() => {
        ta.focus();
        ta.selectionStart = start + before.length;
        ta.selectionEnd = start + before.length + selected.length;
      });
    },
    [value, onChange]
  );

  const insertPrefix = useCallback(
    (prefix: string) => {
      const ta = textareaRef.current;
      if (!ta) return;

      const start = ta.selectionStart;
      // Find line start
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const newValue =
        value.slice(0, lineStart) + prefix + value.slice(lineStart);
      onChange(newValue);

      requestAnimationFrame(() => {
        ta.focus();
        ta.selectionStart = start + prefix.length;
        ta.selectionEnd = start + prefix.length;
      });
    },
    [value, onChange]
  );

  const buttons = [
    { label: "B", title: "Fett", action: () => wrapSelection("**", "**") },
    { label: "I", title: "Kursiv", action: () => wrapSelection("_", "_") },
    {
      label: "H",
      title: "Überschrift",
      action: () => insertPrefix("## "),
    },
    { label: "•", title: "Liste", action: () => insertPrefix("- ") },
    { label: "1.", title: "Nummerierte Liste", action: () => insertPrefix("1. ") },
    { label: ">", title: "Zitat", action: () => insertPrefix("> ") },
    { label: "—", title: "Trennlinie", action: () => wrapSelection("\n---\n", "") },
  ];

  return (
    <div className={className}>
      <div className="flex gap-1 mb-1.5 flex-wrap">
        {buttons.map((btn) => (
          <button
            key={btn.label}
            type="button"
            title={btn.title}
            onClick={btn.action}
            className="px-2.5 py-1 text-xs font-medium rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          >
            {btn.label}
          </button>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white font-mono resize-y"
      />
    </div>
  );
}
