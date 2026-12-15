import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StateIndicator } from "@/engine/StateIndicator";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useGlobalA11yShortcuts } from "@/hooks/useGlobalA11yShortcuts";
import { getDailyActionRoute, getDailyPrompt, getTimeOfDay } from "@/engine/temporalCycle";
import { loadGoals, rollUncompletedGoals, saveGoals } from "@/engine/goalEngine";
import { Button } from "@/components/ui/button";
import { useMicrophone } from "@/contexts/MicrophoneContext";
import { useVoiceSettings } from "@/contexts/VoiceSettingsContext";
import { SosButton } from "@/components/a11y/SosButton";

/**
 * SAIHome — the main home screen.
 * Dark navy background, teal accent, high-contrast white text.
 * SOS is fixed to the bottom and is the last focusable element on the page.
 */

const QUICK_EXIT_URL = "https://weather.com";

interface Room {
  id: string;
  emoji: string;
  label: string;
  sub: string;
  route: string;
}

const ROOMS: Room[] = [
  { id: "bedroom", emoji: "🛏️", label: "Bedroom", sub: "Daily grounding", route: "/bedroom" },
  { id: "ocean", emoji: "🌊", label: "Ocean", sub: "Calm & regulate", route: "/ocean" },
  { id: "forest", emoji: "🌲", label: "Forest", sub: "Goals & learning", route: "/forest" },
  { id: "cabin", emoji: "🏡", label: "Cabin", sub: "Settings", route: "/cabin" },
];

function quickExit() {
  window.location.replace(QUICK_EXIT_URL);
}

export default function SAIHome() {
  const navigate = useNavigate();
  usePageTitle("SAI - Home");
  useGlobalA11yShortcuts();

  const time = getTimeOfDay();
  const { greeting, checkInQuestion, actionLabel } = getDailyPrompt(time);
  const actionRoute = getDailyActionRoute(time);
  const { lastTranscript, clearTranscript, isMicEnabled, isMicMuted } = useMicrophone();
  const { isSpeaking } = useVoiceSettings();
  // Roll and persist once per home mount, never during render.
  useEffect(() => {
    const stored = loadGoals();
    const rolled = rollUncompletedGoals(stored);
    if (rolled !== stored) saveGoals(rolled);
  }, []);

  useEffect(() => {
    if (!lastTranscript || !isMicEnabled || isMicMuted || isSpeaking) return;
    if (lastTranscript.trim().toLowerCase().replace(/[.!?]+$/, "") !== actionLabel.toLowerCase()) return;
    clearTranscript();
    navigate(actionRoute);
  }, [lastTranscript, isMicEnabled, isMicMuted, isSpeaking, actionLabel, actionRoute, clearTranscript, navigate]);

  return (
    <div className="sai-accessible min-h-dvh flex flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
        <span className="text-2xl font-bold text-accent">
          SAI
        </span>
        <div className="flex items-center gap-3">
          <StateIndicator />
          <Button
            type="button"
            onClick={quickExit}
            aria-label="Quick exit — leave this app now and open a weather site"
            variant="outline" className="min-h-[48px] px-3 text-lg"
          >
            <span aria-hidden="true">⚡ </span>Exit
          </Button>
        </div>
      </header>

      <main
        role="main"
        aria-label="SAI home"
        className="flex-1 flex flex-col px-5 pt-8 pb-40 max-w-xl w-full mx-auto"
      >
        <section aria-labelledby="sai-greeting" className="mb-10 text-center">
          <h1 id="sai-greeting" className="text-4xl sm:text-5xl font-semibold tracking-tight">
            {greeting}
          </h1>
          <p className="mt-3 text-xl text-muted-foreground">
            {checkInQuestion}
          </p>
        </section>

        <nav aria-label="Rooms" className="flex flex-col gap-3">
          {ROOMS.map((room) => (
            <Button
              key={room.id}
              type="button"
              aria-label={`${room.label} — ${room.sub}`}
              onClick={() => navigate(room.route)}
              variant="outline" className="min-h-[72px] h-auto w-full justify-start gap-4 px-5 py-3 border-2 border-primary bg-card text-foreground whitespace-normal text-left text-lg"
            >
              <span aria-hidden="true" className="text-3xl">
                {room.emoji}
              </span>
              <span className="flex flex-col">
                <span className="text-lg font-medium">{room.label}</span>
                <span className="text-base text-muted-foreground">
                  {room.sub}
                </span>
              </span>
            </Button>
          ))}
        </nav>

        <Button
          type="button"
          onClick={() => navigate(actionRoute)}
          aria-label={actionLabel}
          className="mt-6 min-h-[64px] w-full whitespace-normal text-lg font-semibold px-5"
        >
          {actionLabel}
        </Button>

        <Button type="button" variant="outline" className="mt-3 min-h-[48px] whitespace-normal text-lg" onClick={() => navigate("/orientation")}>Ten-day orientation and goal review</Button>
        <Button type="button" variant="outline" className="mt-3 min-h-[48px] whitespace-normal text-lg" onClick={() => navigate("/support")}>Support Resource Room</Button>
        <Button type="button" variant="outline" className="mt-3 min-h-[48px] whitespace-normal text-lg" onClick={() => navigate("/house")}>Return to my house and tour</Button>
      </main>

      <SosButton />
    </div>
  );
}
