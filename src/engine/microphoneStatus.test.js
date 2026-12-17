import { describe, expect, test } from "bun:test";
import { getMicrophoneButtonLabel } from "./microphoneStatus";

describe("truthful microphone status", () => {
  test("does not say listening before the recognition start event", () => {
    expect(getMicrophoneButtonLabel({ enabled: true, muted: false, listening: false }))
      .toBe("Microphone enabled, not listening yet, tap to mute");
  });

  test("says listening only after recognition starts", () => {
    expect(getMicrophoneButtonLabel({ enabled: true, muted: false, listening: true }))
      .toBe("Microphone on and listening, tap to mute");
  });

  test("distinguishes muted, off, and failed states", () => {
    expect(getMicrophoneButtonLabel({ enabled: true, muted: true, listening: false }))
      .toBe("Microphone muted, tap to unmute");
    expect(getMicrophoneButtonLabel({ enabled: false, muted: false, listening: false }))
      .toBe("Microphone off, tap to enable");
    expect(getMicrophoneButtonLabel({ enabled: false, muted: false, listening: false, error: "Permission denied" }))
      .toBe("Microphone off, voice input unavailable, tap to try again");
  });
});
