import { afterEach, expect, setSystemTime, test } from "bun:test";
import { getDailyActionRoute, getTimeOfDay } from "./temporalCycle";

afterEach(() => setSystemTime());

for (const [period, hours] of [
  ["morning", [5, 6, 11]],
  ["afternoon", [12, 14, 16]],
  ["evening", [17, 19, 21]],
  ["night", [22, 23, 0, 4]],
]) {
  test(`${period} uses the specified local-hour boundaries`, () => {
    for (const hour of hours) {
      setSystemTime(new Date(2026, 11, 5, hour, 0, 0));
      expect(getTimeOfDay()).toBe(period);
    }
  });
}

test("morning action opens Bedroom", () => {
  expect(getDailyActionRoute("morning")).toBe("/bedroom");
});
test("afternoon action opens Bedroom", () => {
  expect(getDailyActionRoute("afternoon")).toBe("/bedroom");
});
test("evening action opens chat", () => {
  expect(getDailyActionRoute("evening")).toBe("/chat");
});
test("night action opens chat", () => {
  expect(getDailyActionRoute("night")).toBe("/chat");
});