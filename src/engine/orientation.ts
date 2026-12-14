export const DEFAULT_CHECK_IN_TIMES = ["08:00", "12:00", "21:00"] as const;

export type BroadDomain = "physical" | "mental" | "social" | "environmental";
export type TimelineMonths = 6 | 12;
export type CheckInPeriod = "morning" | "afternoon" | "evening";

export interface OrientationProfile {
  domains: BroadDomain[];
  trustedNames: string[];
  goalIdea: string;
  timelineMonths: TimelineMonths;
  checkInTimes: [string, string, string];
  communicationStyle: "reflective" | "direct";
  askBeforeResources: boolean;
  startDate: string;
  createdAt: string;
}

export const BROAD_DOMAIN_QUESTIONS: Record<BroadDomain, { question: string; examples: string[] }> = {
  physical: {
    question: "Would support with your body, health, energy, or daily physical routines be useful?",
    examples: ["Sleep, pain, medication routines, mobility, sensory needs, or getting to appointments."],
  },
  mental: {
    question: "Would support with thoughts, feelings, stress, or emotional routines be useful?",
    examples: ["Feeling overwhelmed, low motivation, worry, grounding, or finding mental-health support."],
  },
  social: {
    question: "Would support with people, connection, communication, or relationships be useful?",
    examples: ["Feeling isolated, setting boundaries, rebuilding trust, or contacting someone you choose."],
  },
  environmental: {
    question: "Would support with your surroundings or practical life systems be useful?",
    examples: ["Housing, safety, money, transport, benefits, work, education, or legal responsibilities."],
  },
};

const ORIENTATION_THEMES = [
  { focus: "strengths", reflection: "You already bring experience that can help here.", question: "What is one strength you could use in a small way today?" },
  { focus: "skills", reflection: "A skill can be practical, creative, social, or something you learned to survive.", question: "What is one skill you might practice for a few minutes today?" },
  { focus: "interests", reflection: "Interest can make a step feel more like yours.", question: "What small action connected to an interest feels possible today?" },
  { focus: "aspirations", reflection: "Your hopes can guide the plan without becoming pressure.", question: "What is one small action that points toward something you want?" },
  { focus: "coping tools", reflection: "Different days need different tools; there is no single right method.", question: "Which coping tool could you try in one small, accessible way today?" },
  { focus: "support", reflection: "Support is a choice, not an obligation.", question: "What is one small way you could make support easier to reach or ask for?" },
  { focus: "circumstances", reflection: "Your surroundings and resources matter as much as motivation.", question: "What is one practical step that could make today a little more workable?" },
  { focus: "accessible alternatives", reflection: "If the first route does not fit, the goal still matters and the route can change.", question: "What is one accessible alternative you could try today?" },
  { focus: "repair and choice", reflection: "Repair can be small, and protecting yourself can be the healthier choice.", question: "What is one small repair, boundary, or safer choice you want to consider?" },
  { focus: "building forward", reflection: "You have spent ten days noticing what fits; that information is valuable.", question: "What is one small step you want to carry into the next part of your plan?" },
] as const;

const DOMAIN_REFLECTIONS: Record<BroadDomain, string> = {
  physical: "We can account for access, energy, pain, and the routines that support your body.",
  mental: "We can make room for reflection and regulation without judging what comes up.",
  social: "We can consider connection, boundaries, and communication at your pace.",
  environmental: "We can work with real-world conditions, choices, deadlines, and available support.",
};

export function localDateISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function nextLocalMorningISO(now = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return localDateISO(next);
}

export function createOrientationProfile(
  input: Omit<OrientationProfile, "startDate" | "createdAt" | "trustedNames"> & { trustedNames?: string[] },
  now = new Date(),
): OrientationProfile {
  return {
    ...input,
    trustedNames: (input.trustedNames ?? []).map((name) => name.trim()).filter(Boolean).slice(0, 2),
    checkInTimes: normalizeCheckInTimes(input.checkInTimes),
    startDate: nextLocalMorningISO(now),
    createdAt: now.toISOString(),
  };
}

export function normalizeCheckInTimes(times: readonly string[]): [string, string, string] {
  return [0, 1, 2].map((index) => {
    const value = times[index] ?? DEFAULT_CHECK_IN_TIMES[index];
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : DEFAULT_CHECK_IN_TIMES[index];
  }) as [string, string, string];
}

export function parseConversationalTimes(text: string): [string, string, string] | null {
  const matches = [...text.toLowerCase().matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/g)];
  if (matches.length < 3) return null;
  const parsed = matches.slice(0, 3).map((match) => {
    let hour = Number(match[1]);
    const minute = Number(match[2] ?? 0);
    const meridiem = match[3];
    if (hour > 23 || minute > 59 || (!meridiem && hour > 23)) return null;
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  });
  return parsed.every((value): value is string => Boolean(value))
    ? normalizeCheckInTimes(parsed as string[])
    : null;
}

export function getOrientationDay(profile: OrientationProfile, now = new Date()): number {
  const today = localDateISO(now);
  if (today < profile.startDate) return 0;
  const start = new Date(`${profile.startDate}T00:00:00`);
  const current = new Date(`${today}T00:00:00`);
  return Math.floor((current.getTime() - start.getTime()) / 86_400_000) + 1;
}

export function getCheckInPeriod(times: readonly string[], now = new Date()): CheckInPeriod {
  const normalized = normalizeCheckInTimes(times);
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  if (minutes >= toMinutes(normalized[2])) return "evening";
  if (minutes >= toMinutes(normalized[1])) return "afternoon";
  return "morning";
}

export function getOrientationPrompt(
  day: number,
  domains: BroadDomain[],
  period: CheckInPeriod,
): { focus: string; reflection: string; goalQuestion: string; branch?: string } {
  const theme = ORIENTATION_THEMES[Math.max(0, Math.min(9, day - 1))];
  const branch = domains.length === 1 ? DOMAIN_REFLECTIONS[domains[0]] : undefined;
  if (period === "afternoon") {
    return {
      focus: theme.focus,
      reflection: `${theme.reflection} Noticing effort counts, even when the step changes.`,
      goalQuestion: "What is one small next step you want to acknowledge or adjust?",
      branch,
    };
  }
  if (period === "evening") {
    return {
      focus: theme.focus,
      reflection: "You do not owe perfection. An unfinished step is information, not failure.",
      goalQuestion: "Would you like to carry one small step into tomorrow or leave it here without penalty?",
      branch,
    };
  }
  return { ...theme, branch };
}

const STORAGE_KEY = "sai_orientation_profile";

export function loadOrientationProfile(): OrientationProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<OrientationProfile>;
    if (!value.startDate || !value.createdAt || (value.timelineMonths !== 6 && value.timelineMonths !== 12)) return null;
    return {
      domains: Array.isArray(value.domains) ? value.domains.filter((d): d is BroadDomain => ["physical", "mental", "social", "environmental"].includes(d)) : [],
      trustedNames: Array.isArray(value.trustedNames) ? value.trustedNames.filter((n): n is string => typeof n === "string").slice(0, 2) : [],
      goalIdea: typeof value.goalIdea === "string" ? value.goalIdea : "",
      timelineMonths: value.timelineMonths,
      checkInTimes: normalizeCheckInTimes(value.checkInTimes ?? DEFAULT_CHECK_IN_TIMES),
      communicationStyle: value.communicationStyle === "direct" ? "direct" : "reflective",
      askBeforeResources: value.askBeforeResources !== false,
      startDate: value.startDate,
      createdAt: value.createdAt,
    };
  } catch {
    return null;
  }
}

export function saveOrientationProfile(profile: OrientationProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // The current session remains usable when storage is unavailable.
  }
}

export function clearOrientationProfile(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
}
