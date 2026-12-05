import type { Goal } from "@/types/sai";

export const LEGACY_GOAL_STORAGE_KEY = "sai_legacy_goals";

// Older array-shaped goals must not read/write the fracturing engine's store.
export function loadLegacyGoals(storage: Pick<Storage, "getItem">): Goal[] {
  try {
    const raw = storage.getItem(LEGACY_GOAL_STORAGE_KEY) ?? storage.getItem("sai_goals");
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}