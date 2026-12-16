import { describe, expect, test } from "bun:test";
import { canEnableDeviceRecorder, getRecorderEligibility, loadDeviceRecorderChoice, saveDeviceRecorderChoice, US_STATES } from "./recordingConsent";

describe("device recorder consent", () => {
  test("covers every US state and DC", () => {
    expect(US_STATES).toHaveLength(51);
  });

  test.each(["CA", "CT", "DE", "FL", "HI", "IL", "MD", "MA", "MT", "NV", "NH", "OR", "PA", "WA"])(
    "blocks all-party or mixed-rule state %s",
    (state) => {
      expect(getRecorderEligibility(state)).toBe("blocked");
      expect(canEnableDeviceRecorder(state)).toBe(false);
    },
  );

  test("requires a recognized state before enabling", () => {
    expect(canEnableDeviceRecorder("")).toBe(false);
    expect(canEnableDeviceRecorder("XX")).toBe(false);
    expect(canEnableDeviceRecorder("NY")).toBe(true);
  });

  test("persists only the yes/no choice", () => {
    const values = new Map();
    const storage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    };
    saveDeviceRecorderChoice(true, storage);
    expect([...values.entries()]).toEqual([["sai_dv_device_recorder_choice", "yes"]]);
    expect(loadDeviceRecorderChoice(storage)).toBe(true);
    saveDeviceRecorderChoice(false, storage);
    expect(values.get("sai_dv_device_recorder_choice")).toBe("no");
    expect(loadDeviceRecorderChoice(storage)).toBe(false);
  });
});
