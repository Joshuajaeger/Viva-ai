import { useSyncExternalStore } from "react";
import { dataSchema, emptyData, type Data } from "./schema";

export const KEY = "coaching-app/v1";

/** `unreadable` keeps the raw stored value so it is never overwritten silently. */
export type State = { data: Data; problem: null | "unreadable" | "save-failed"; raw?: string };

export function parseData(raw: string): Data | null {
  try {
    const result = dataSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function load(): State {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return { data: emptyData(), problem: "save-failed" };
  }
  if (raw === null) return { data: emptyData(), problem: null };
  const data = parseData(raw);
  return data ? { data, problem: null } : { data: emptyData(), problem: "unreadable", raw };
}

let state: State | undefined;
const listeners = new Set<() => void>();
const current = () => (state ??= load());
const emit = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

function persist(data: Data) {
  if (current().problem === "unreadable") return emit({ ...current(), data });
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    emit({ data, problem: null });
  } catch {
    emit({ data, problem: "save-failed" });
  }
}

export const update = (recipe: (data: Data) => Data) => persist(recipe(current().data));

/** Explicit user action: replaces everything, including unreadable stored data. */
export function replaceAll(data: Data) {
  state = { data, problem: null };
  persist(data);
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

if (typeof window !== "undefined") {
  // Another tab saved: reload so this tab does not overwrite it with stale data.
  window.addEventListener("storage", (e) => {
    if (e.key === KEY || e.key === null) emit(load());
  });
}

export const useStore = () => useSyncExternalStore(subscribe, current);
export const useData = () => useStore().data;
export const newId = () => crypto.randomUUID();
