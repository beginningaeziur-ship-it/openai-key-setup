import { useCallback, useEffect, useState } from "react";
import { useMicrophone } from "@/contexts/MicrophoneContext";
import { useVoiceSettings } from "@/contexts/VoiceSettingsContext";
import {
  VOICE_SAFETY_EVENT,
  type VoiceSafetyCommand,
} from "@/engine/voiceSafety";
import { openSOS } from "@/hooks/useGlobalA11yShortcuts";

/** Global, transcript-free safety commands. Raw speech is never persisted by this control. */
export function VoiceSafetyControls() {
  const { setMuted, disableMicrophone } = useMicrophone();
  const { speak, stopSpeaking, setVoiceEnabled, voiceEnabled } = useVoiceSettings();
  const [announcement, setAnnouncement] = useState("");

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
    if (voiceEnabled) void speak(message);
  }, [voiceEnabled, speak]);

  useEffect(() => {
    const handleCommand = (event: Event) => {
      const command = (event as CustomEvent<VoiceSafetyCommand>).detail;
      if (!command) return;

      if (command.type === "end") {
        stopSpeaking();
        disableMicrophone();
        setVoiceEnabled(false);
        setAnnouncement("SAI ended. Microphone and voice are off. Text remains available.");
        return;
      }

      // Do not leave recognition running over SAI's spoken confirmation or the SOS dialog.
      setMuted(true);

      if (command.type === "sos") {
        openSOS();
        announce("SOS is open. Microphone is muted. Choose a call or safety-plan option.");
        return;
      }

      announce(`Opening the phone dialer for ${command.number}. The call is not connected yet.`);
      window.location.href = `tel:${command.number}`;
    };

    document.addEventListener(VOICE_SAFETY_EVENT, handleCommand);
    return () => document.removeEventListener(VOICE_SAFETY_EVENT, handleCommand);
  }, [announce, disableMicrophone, setMuted, setVoiceEnabled, stopSpeaking]);

  return <span className="sr-only" role="status" aria-live="assertive">{announcement}</span>;
}
