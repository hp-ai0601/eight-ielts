"use client";

import { sessionId } from "./store";

export interface MistakeItem {
  id: string;
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  options?: string[];
  why?: string;
  source: string;
  at: number;
  wrongCount: number;
  resolved: boolean;
}

function storageKey() {
  return `eight.mistakes.${sessionId() || "guest"}`;
}

function makeId(prompt: string, correctAnswer: string) {
  const raw = `${prompt.trim().toLowerCase()}|${correctAnswer.trim().toLowerCase()}`;
  let h = 0;
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0;
  return `m-${h.toString(36)}`;
}

export function loadMistakes(): MistakeItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MistakeItem[]) : [];
  } catch {
    return [];
  }
}

function saveMistakes(list: MistakeItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(), JSON.stringify(list.slice(0, 200)));
  window.dispatchEvent(new Event("eight"));
}

export function recordMistake(input: {
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  options?: string[];
  why?: string;
  source: string;
}) {
  if (typeof window === "undefined") return;
  const list = loadMistakes();
  const id = makeId(input.prompt, input.correctAnswer);
  const idx = list.findIndex((x) => x.id === id);
  if (idx >= 0) {
    const prev = list[idx];
    list.splice(idx, 1);
    list.unshift({
      ...prev,
      yourAnswer: input.yourAnswer || "(bỏ trống)",
      options: input.options ?? prev.options,
      why: input.why ?? prev.why,
      source: input.source || prev.source,
      at: Date.now(),
      wrongCount: prev.wrongCount + 1,
      resolved: false,
    });
  } else {
    list.unshift({
      id,
      prompt: input.prompt,
      yourAnswer: input.yourAnswer || "(bỏ trống)",
      correctAnswer: input.correctAnswer,
      options: input.options,
      why: input.why,
      source: input.source || "Bài luyện tập",
      at: Date.now(),
      wrongCount: 1,
      resolved: false,
    });
  }
  saveMistakes(list);
}

export function resolveMistake(id: string, resolved = true) {
  const list = loadMistakes().map((m) => (m.id === id ? { ...m, resolved } : m));
  saveMistakes(list);
  return list;
}

export function removeMistake(id: string) {
  const list = loadMistakes().filter((m) => m.id !== id);
  saveMistakes(list);
  return list;
}

export function clearResolvedMistakes() {
  const list = loadMistakes().filter((m) => !m.resolved);
  saveMistakes(list);
  return list;
}

export function unresolvedMistakeCount(): number {
  return loadMistakes().filter((m) => !m.resolved).length;
}
