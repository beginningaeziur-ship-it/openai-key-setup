import { getKnowledgeModule, type KnowledgeModule } from "./supportKnowledge";

const STORAGE_KEY = "sai_support_goal_path";

export function loadSupportPath(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string" && Boolean(getKnowledgeModule(id)))
      : [];
  } catch {
    return [];
  }
}

export function saveSupportPath(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)].filter((id) => getKnowledgeModule(id))));
  } catch {
    // Keep the in-memory path usable if storage is unavailable.
  }
}

export function getPersonalizedModules(ids: string[]): KnowledgeModule[] {
  return ids.map(getKnowledgeModule).filter((module): module is KnowledgeModule => Boolean(module));
}
