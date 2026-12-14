import { describe, expect, test } from "bun:test";
import { SUPPORT_KNOWLEDGE } from "./supportKnowledge";
import { getPersonalizedModules } from "./supportPath";

describe("support and advocacy knowledge", () => {
  test("all requested circumstance modules have original branch guidance and official starting points", () => {
    expect(SUPPORT_KNOWLEDGE.map((module) => module.id)).toEqual([
      "medical", "mental-health", "disability", "housing", "safety-dv", "judicial-reentry",
      "employment", "education", "finances", "relationships", "transportation", "benefits", "consumer-advocacy",
    ]);
    for (const module of SUPPORT_KNOWLEDGE) {
      expect(module.branchQuestion.endsWith("?")).toBe(true);
      expect(module.practicalChoices.length).toBeGreaterThan(0);
      expect(module.officialSources.length).toBeGreaterThan(0);
      expect(module.officialSources.every((source) => source.url.startsWith("https://") && source.jurisdiction.length > 0)).toBe(true);
    }
  });

  test("personalized maps include only explicitly selected valid modules", () => {
    expect(getPersonalizedModules(["housing", "unknown", "housing"]).map((module) => module.id)).toEqual(["housing", "housing"]);
    expect(getPersonalizedModules([])).toEqual([]);
  });
});
