import { describe, expect, test } from "bun:test";
import { createFlexibleGoalScaffold } from "./goalScaffold";
import {
  DEFAULT_CHECK_IN_TIMES,
  createOrientationProfile,
  getCheckInPeriod,
  getOrientationDay,
  getOrientationPrompt,
  localDateISO,
  parseConversationalTimes,
} from "./orientation";

const baseInput = {
  domains: ["environmental"],
  trustedNames: ["Alex", "Sam", "Not saved"],
  goalIdea: "Make mornings more manageable",
  timelineMonths: 12,
  checkInTimes: [...DEFAULT_CHECK_IN_TIMES],
  communicationStyle: "reflective",
  askBeforeResources: true,
};

describe("consent-first intake and orientation", () => {
  test("orientation starts on the next local morning and stores at most two familiar names", () => {
    const now = new Date(2026, 11, 14, 23, 30);
    const profile = createOrientationProfile(baseInput, now);
    expect(profile.startDate).toBe("2026-12-15");
    expect(profile.trustedNames).toEqual(["Alex", "Sam"]);
    expect(getOrientationDay(profile, now)).toBe(0);
    expect(getOrientationDay(profile, new Date(2026, 11, 24, 8))).toBe(10);
    expect(getOrientationDay(profile, new Date(2026, 11, 25, 8))).toBe(11);
  });

  test("default and conversational check-in times remain local and ordered by period", () => {
    expect(parseConversationalTimes("8 am, noon, and 9 pm")).toEqual(["08:00", "12:00", "21:00"]);
    expect(parseConversationalTimes("7:30 am 1:15 pm 8:45 pm")).toEqual(["07:30", "13:15", "20:45"]);
    expect(parseConversationalTimes("morning afternoon evening")).toBeNull();
    expect(getCheckInPeriod(DEFAULT_CHECK_IN_TIMES, new Date(2026, 11, 15, 8))).toBe("morning");
    expect(getCheckInPeriod(DEFAULT_CHECK_IN_TIMES, new Date(2026, 11, 15, 12))).toBe("afternoon");
    expect(getCheckInPeriod(DEFAULT_CHECK_IN_TIMES, new Date(2026, 11, 15, 21))).toBe("evening");
  });

  test("ten daily themes balance strengths, access, support, choice, and positive reinforcement", () => {
    expect(getOrientationPrompt(1, [], "morning").focus).toBe("strengths");
    expect(getOrientationPrompt(5, ["mental"], "afternoon").focus).toBe("coping tools");
    expect(getOrientationPrompt(8, ["physical"], "morning").focus).toBe("accessible alternatives");
    expect(getOrientationPrompt(10, [], "evening").reflection).toContain("not failure");
  });

  test("the approved scaffold is 1 long, 16 medium, 32 micro, and 64 mini-micro flexible slots", () => {
    const long = createFlexibleGoalScaffold("Stabilize housing", 6);
    const medium = long.mediumGoals;
    const micro = medium.flatMap((goal) => goal.microGoals);
    const mini = micro.flatMap((goal) => goal.miniGoals);
    expect(long.text).toBe("Stabilize housing");
    expect(long.timelineMonths).toBe(6);
    expect(long.scaffoldApproved).toBe(true);
    expect(medium).toHaveLength(16);
    expect(micro).toHaveLength(32);
    expect(mini).toHaveLength(64);
    expect(medium.every((goal) => goal.text === "" && goal.guidance?.approved === false)).toBe(true);
    expect(mini.every((goal) => goal.text === "" && goal.scheduledDate === "")).toBe(true);
    expect(mini.every((goal) => goal.guidance && goal.guidance.prerequisites.length === 1)).toBe(true);
    expect(mini.every((goal) => goal.guidance?.accessibleAlternatives.length === 0)).toBe(true);
  });

  test("local dates do not use UTC date slicing", () => {
    expect(localDateISO(new Date(2026, 0, 2, 23, 59))).toBe("2026-01-02");
  });
});
