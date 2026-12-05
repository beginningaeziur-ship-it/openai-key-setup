import { expect, test } from "bun:test";
import { LEGACY_GOAL_STORAGE_KEY, loadLegacyGoals } from "./legacyGoals";

test("legacy goals use a different key from the daily goal engine", () => {
  expect(LEGACY_GOAL_STORAGE_KEY).not.toBe("sai_goals");
});

test("legacy hydration preserves array goals from the old key", () => {
  const goals = [{ id: "old-goal", text: "Care" }];
  expect(loadLegacyGoals({ getItem: key => key === "sai_goals" ? JSON.stringify(goals) : null })).toEqual(goals);
});

test("legacy hydration never consumes a daily fracturing store", () => {
  expect(loadLegacyGoals({ getItem: () => JSON.stringify({ longGoal: { id: "daily" } }) })).toEqual([]);
});