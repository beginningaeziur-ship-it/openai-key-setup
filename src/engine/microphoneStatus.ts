export interface MicrophoneStatusInput {
  enabled: boolean;
  muted: boolean;
  listening: boolean;
  error?: string | null;
}

/** Accessible names distinguish permission, capture, and actual speech recognition. */
export function getMicrophoneButtonLabel({
  enabled,
  muted,
  listening,
  error,
}: MicrophoneStatusInput): string {
  if (error) return "Microphone off, voice input unavailable, tap to try again";
  if (!enabled) return "Microphone off, tap to enable";
  if (muted) return "Microphone muted, tap to unmute";
  if (!listening) return "Microphone enabled, not listening yet, tap to mute";
  return "Microphone on and listening, tap to mute";
}
