export type VoiceSafetyCommand =
  | { type: "sos" }
  | { type: "dial"; number: "988" | "911" }
  | { type: "end" };

export const VOICE_SAFETY_EVENT = "sai:voice-safety-command";

/** Recognize only complete safety commands so ordinary conversation is not intercepted. */
export function parseVoiceSafetyCommand(transcript: string): VoiceSafetyCommand | null {
  const normalized = transcript
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
  const withoutWakeWord = normalized.replace(/^sai[\s,]+/, "");
  const usedWakeWord = normalized !== withoutWakeWord;

  if (["sos", "open sos", "emergency sos"].includes(withoutWakeWord)) {
    return { type: "sos" };
  }

  const dial = /^(?:dial|call)\s+(988|911)$/.exec(withoutWakeWord);
  if (dial) return { type: "dial", number: dial[1] as "988" | "911" };

  // End requires the wake word so a user saying "end" in another context is not disconnected.
  if (usedWakeWord && withoutWakeWord === "end") return { type: "end" };

  return null;
}

/** Build a dialer link from the saved contact without executing or transmitting anything. */
export function getTelephoneHref(phone: string): string | null {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  return `tel:${trimmed.startsWith("+") ? "+" : ""}${digits}`;
}
