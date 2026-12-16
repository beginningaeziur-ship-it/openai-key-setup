export const RECORDING_LAW_REVIEWED_ON = "2026-12-16";

export const US_STATES = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"],
  ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
] as const;

// Conservative union of current all-party and mixed/unclear rules for calls or
// in-person conversations. Laws and exceptions change; this is not legal advice.
const ALL_PARTY_OR_MIXED_STATES = new Set([
  "CA", "CT", "DE", "FL", "HI", "IL", "MD", "MA", "MT", "NV", "NH", "OR", "PA", "WA",
]);

export type RecorderEligibility = "eligible-with-consent" | "blocked" | "unknown-state";

export function getRecorderEligibility(state: string): RecorderEligibility {
  const normalized = state.trim().toUpperCase();
  if (!US_STATES.some(([code]) => code === normalized)) return "unknown-state";
  return ALL_PARTY_OR_MIXED_STATES.has(normalized) ? "blocked" : "eligible-with-consent";
}

export function canEnableDeviceRecorder(state: string): boolean {
  return getRecorderEligibility(state) === "eligible-with-consent";
}

const RECORDER_CHOICE_KEY = "sai_dv_device_recorder_choice";

export function loadDeviceRecorderChoice(storage: Pick<Storage, "getItem"> = localStorage): boolean {
  return storage.getItem(RECORDER_CHOICE_KEY) === "yes";
}

export function saveDeviceRecorderChoice(enabled: boolean, storage: Pick<Storage, "setItem"> = localStorage): void {
  storage.setItem(RECORDER_CHOICE_KEY, enabled ? "yes" : "no");
}

export function clearDeviceRecorderChoice(storage: Pick<Storage, "removeItem"> = localStorage): void {
  storage.removeItem(RECORDER_CHOICE_KEY);
}
