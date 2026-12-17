import { describe, expect, test } from "bun:test";
import { getTelephoneHref, parseVoiceSafetyCommand } from "./voiceSafety";

describe("global voice safety commands", () => {
  test.each(["SAI, SOS", "sai sos", "SOS!"])("opens SOS for %s", (transcript) => {
    expect(parseVoiceSafetyCommand(transcript)).toEqual({ type: "sos" });
  });

  test.each([
    ["SAI, dial 988", "988"],
    ["SAI call 911.", "911"],
    ["dial 988", "988"],
  ])("recognizes %s without claiming the call connected", (transcript, number) => {
    expect(parseVoiceSafetyCommand(transcript)).toEqual({ type: "dial", number });
  });

  test("requires the wake word for End", () => {
    expect(parseVoiceSafetyCommand("SAI, end")).toEqual({ type: "end" });
    expect(parseVoiceSafetyCommand("end")).toBeNull();
  });

  test("does not intercept ordinary conversation or partial commands", () => {
    expect(parseVoiceSafetyCommand("I need help with my SOS feelings")).toBeNull();
    expect(parseVoiceSafetyCommand("please call 988 tomorrow")).toBeNull();
    expect(parseVoiceSafetyCommand("SAI, never end this conversation")).toBeNull();
  });

  test("uses only a sanitized saved telephone number", () => {
    expect(getTelephoneHref("(212) 555-0142")).toBe("tel:2125550142");
    expect(getTelephoneHref("+44 20 7946 0958")).toBe("tel:+442079460958");
    expect(getTelephoneHref("not saved")).toBeNull();
    expect(getTelephoneHref("123")).toBeNull();
  });
});
