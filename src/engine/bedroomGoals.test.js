import { expect, test } from "bun:test";
import { getBedroomGrounding, getGoalNumber } from "./bedroomGoals";
import { getTodaysMiniGoals, rollUncompletedGoals } from "./goalEngine";

test("grounding repeats by weekday with seven distinct phrases", () => {
  const phrases = Array.from({ length: 7 }, (_, day) => getBedroomGrounding(new Date(2026, 10, 15 + day)));
  expect(new Set(phrases).size).toBe(7);
  expect(getBedroomGrounding(new Date(2026, 10, 22))).toBe(phrases[0]);
});

test("voice completion identifies a specific goal and rejects invalid numbers", () => {
  expect(getGoalNumber("Complete goal one")).toBe(1);
  expect(getGoalNumber("mark goal 2 done")).toBe(2);
  expect(getGoalNumber("complete goal 0")).toBeNull();
  expect(getGoalNumber("hello")).toBeNull();
});

test("today includes completed goals and yesterday's goals roll without penalty", () => {
  const today = new Date().toISOString().slice(0, 10);
  const previous = new Date(); previous.setDate(previous.getDate() - 1);
  const yesterday = previous.toISOString().slice(0, 10);
  const store = { lastUpdated: yesterday, longGoal: { id: "focus", text: "Stability", status: "active", createdAt: yesterday, mediumGoals: [{ id: "medium", text: "Care", status: "active", microGoals: [{ id: "micro", text: "Today", status: "active", miniGoals: [
    { id: "rolled", text: "Drink water", status: "active", scheduledDate: yesterday },
    { id: "done", text: "Rest", status: "completed", scheduledDate: today },
    { id: "old", text: "Yesterday complete", status: "completed", scheduledDate: yesterday },
  ] }] }] } };
  const goals = getTodaysMiniGoals(rollUncompletedGoals(store));
  expect(goals.map(goal => goal.id)).toEqual(["rolled", "done"]);
  expect(goals[0]).toEqual({ id: "rolled", text: "Drink water", status: "rolled", scheduledDate: today });
  expect(store.longGoal.mediumGoals[0].microGoals[0].miniGoals[0].scheduledDate).toBe(yesterday);
});