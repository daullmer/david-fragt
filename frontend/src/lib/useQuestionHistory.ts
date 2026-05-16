import { useCallback, useRef } from "react";
import { Question } from "@/lib/types";

export interface HistoryEntry {
  question: Question;
  colorIndex: number;
}

const STORAGE_KEY = "david-fragt-history";

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // sessionStorage full or unavailable
  }
}

export function useQuestionHistory() {
  const stackRef = useRef<HistoryEntry[]>(loadHistory());

  const push = useCallback((question: Question, colorIndex: number) => {
    stackRef.current = [...stackRef.current, { question, colorIndex }];
    saveHistory(stackRef.current);
  }, []);

  const pop = useCallback((): HistoryEntry | undefined => {
    if (stackRef.current.length === 0) return undefined;
    const entry = stackRef.current[stackRef.current.length - 1];
    stackRef.current = stackRef.current.slice(0, -1);
    saveHistory(stackRef.current);
    return entry;
  }, []);

  const clear = useCallback(() => {
    stackRef.current = [];
    saveHistory([]);
  }, []);

  const canGoBack = () => stackRef.current.length > 0;

  return { push, pop, clear, canGoBack };
}
