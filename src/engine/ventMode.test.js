import { describe, expect, test } from "bun:test";
import { CRISIS_CHOICES, detectCrisisSignal, detectVentIntent, getConversationResponse, getResponseMode } from "./ventMode";
import { conversationReducer } from "./useSAIConversation";

describe("conversation policy", () => {
  for (const phrase of ["vent", "just listen", "don't give me options", "i need to talk", "let me vent", "not looking for advice", "just hear me"]) {
    test(`recognizes vent phrase: ${phrase}`, () => {
      expect(detectVentIntent(`Today: ${phrase.toUpperCase()}.`)).toBe(true);
      expect(getResponseMode(phrase, "normal")).toBe("vent");
    });
  }
  for (const phrase of ["want to die", "kill myself", "end it", "can't go on", "not safe", "hurt myself", "crisis", "911", "emergency"]) {
    test(`crisis overrides every mode: ${phrase}`, () => {
      expect(detectCrisisSignal(`I said ${phrase.toUpperCase()}.`)).toBe(true);
      for (const mode of ["normal", "vent", "crisis"]) {
        expect(getResponseMode(`just listen ${phrase}`, mode)).toBe("crisis");
      }
    });
  }
  for (const phrase of ["ok", "thanks", "i feel better", "done"]) {
    test(`vent exits on ${phrase}, but crisis stays locked`, () => {
      expect(getResponseMode(` ${phrase.toUpperCase()}! `, "vent")).toBe("normal");
      expect(getResponseMode(phrase, "crisis")).toBe("crisis");
    });
  }
  test("unrelated text preserves mode and does not match embedded exit words", () => {
    expect(detectVentIntent("hello")).toBe(false);
    expect(detectCrisisSignal("hello")).toBe(false);
    for (const mode of ["normal", "vent", "crisis"]) {
      expect(getResponseMode("hello", mode)).toBe(mode);
    }
    expect(getResponseMode("I am broken and not done", "vent")).toBe("vent");
  });
  test("crisis offers exactly two choices with a 988 call link", () => {
    expect(CRISIS_CHOICES).toHaveLength(2);
    expect(CRISIS_CHOICES[0].href).toBe("tel:988");
    expect(CRISIS_CHOICES[0].number).toBe("988");
    expect(getConversationResponse("crisis").split("\n")).toHaveLength(2);
    expect(getConversationResponse("crisis")).toContain("tel:988");
  });
  test("vent sends validation with no selectable choices", () => {
    const next = conversationReducer({ mode: "normal", messages: [] }, { type: "send", text: "just listen", timestamp: "2026-11-14T19:53:00.000Z" });
    expect(next.mode).toBe("vent");
    expect(next.messages).toHaveLength(2);
    expect(next.messages[1]).toEqual({ role: "sai", text: getConversationResponse("vent"), timestamp: "2026-11-14T19:53:00.000Z" });
    expect(Object.keys(next.messages[1]).sort()).toEqual(["role", "text", "timestamp"]);
  });
  test("queued turns use the previous mode and clearing never unlocks crisis", () => {
    let state = { mode: "normal", messages: [] };
    for (const text of ["vent", "still struggling", "thanks", "hello", "not safe", "done"]) {
      state = conversationReducer(state, { type: "send", text, timestamp: new Date().toISOString() });
    }
    expect(state.messages.map((message) => message.role)).toEqual(Array(6).fill(["user", "sai"]).flat());
    expect(state.messages[7].text).toBe("Got it.");
    expect(state.mode).toBe("crisis");
    expect(state.messages[11].text).toContain("tel:988");
    expect(conversationReducer(state, { type: "clear" })).toEqual({ mode: "crisis", messages: [] });
  });
});