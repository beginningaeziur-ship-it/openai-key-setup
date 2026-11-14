/** Keyword-based conversation policy. Crisis mode never exits implicitly. */
export type ConversationMode = "normal" | "vent" | "crisis";

const ventPhrases = [
  "vent", "just listen", "don't give me options", "i need to talk",
  "let me vent", "not looking for advice", "just hear me",
];
const crisisPhrases = [
  "want to die", "kill myself", "end it", "can't go on", "not safe",
  "hurt myself", "crisis", "911", "emergency",
];

export function detectVentIntent(text: string): boolean {
  const normalized = text.toLowerCase();
  return ventPhrases.some((phrase) => normalized.includes(phrase));
}

export function detectCrisisSignal(text: string): boolean {
  const normalized = text.toLowerCase();
  return crisisPhrases.some((phrase) => normalized.includes(phrase));
}

export function getResponseMode(text: string, currentMode: ConversationMode): ConversationMode {
  if (detectCrisisSignal(text)) return "crisis";
  if (currentMode === "normal" && detectVentIntent(text)) return "vent";
  // Match complete exit phrases, not substrings such as "broken" or "not done".
  if (currentMode === "vent" && /^\s*(ok|thanks|i feel better|done)[.!?]*\s*$/i.test(text)) {
    return "normal";
  }
  return currentMode;
}

/** Two choices only; the first retains both the visible number and call URI. */
export const CRISIS_CHOICES = [
  { label: "Talk to a crisis counselor", href: "tel:988", number: "988" },
  { label: "Build a safety plan with me" },
] as const;

export function getConversationResponse(mode: ConversationMode): string {
  if (mode === "vent") return "I hear you.";
  if (mode === "crisis") {
    const [counselor, safetyPlan] = CRISIS_CHOICES;
    return `${counselor.label} (${counselor.number}, ${counselor.href})\n${safetyPlan.label}`;
  }
  return "Got it.";
}