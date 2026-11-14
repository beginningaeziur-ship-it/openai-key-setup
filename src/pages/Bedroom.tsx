import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Square, SquareCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RoomLayout } from "@/components/rooms/RoomLayout";
import { useGoals } from "@/engine/useGoals";
import { getBedroomGrounding, getGoalNumber } from "@/engine/bedroomGoals";
import { useMicrophone } from "@/contexts/MicrophoneContext";
import { useVoiceSettings } from "@/contexts/VoiceSettingsContext";
import { openSOS } from "@/hooks/useGlobalA11yShortcuts";

export default function Bedroom() {
  const { longGoal, todaysMiniGoals, addMiniGoal, completeMiniGoal } = useGoals();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { lastTranscript, clearTranscript, isMicEnabled, isMicMuted } = useMicrophone();
  const { speak, isSpeaking } = useVoiceSettings();
  const navigate = useNavigate();
  const grounding = getBedroomGrounding();

  const announce = (text: string) => {
    setAnnouncement(text);
    void speak(text);
  };
  const saveGoal = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      announce("What small goal would you like to set?");
      inputRef.current?.focus();
      return;
    }
    addMiniGoal(trimmed, new Date().toISOString().slice(0, 10));
    setDraft("");
    setEditing(false);
    announce("Your goal is ready for today.");
  };
  const complete = (id: string, text: string) => {
    completeMiniGoal(id);
    announce(`${text}. Done. Small steps count.`);
  };

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  // Consume only consented microphone input, never while SAI is speaking.
  useEffect(() => {
    if (!lastTranscript || !isMicEnabled || isMicMuted || isSpeaking) return;
    const text = lastTranscript.trim();
    const command = text.toLowerCase();
    clearTranscript();
    if (/^(home|back|back to home)$/.test(command)) navigate("/sai-home");
    else if (/^(sos|emergency|help now)$/.test(command)) openSOS();
    else if (/^(read goals|today's goals|read my goals)$/.test(command)) {
      announce(todaysMiniGoals.length
        ? todaysMiniGoals.map((goal, index) => `Goal ${index + 1}: ${goal.text}. ${goal.status === "completed" ? "Done." : ""}`).join(" ")
        : "No goals set yet.");
    } else if (/^(set your first goal|set my first goal|new goal)$/.test(command)) {
      setEditing(true);
      announce("What small goal would you like to set?");
    } else if (/^(add|set) goal\s+/i.test(text)) saveGoal(text.replace(/^(add|set) goal\s+/i, ""));
    else if (command === "save goal" && editing) saveGoal(draft);
    else {
      const number = getGoalNumber(command);
      if (number !== null) {
        const goal = todaysMiniGoals[number - 1];
        if (goal && goal.status !== "completed") complete(goal.id, goal.text);
        else announce(goal ? "That goal is already done." : "That goal number isn't on today's list.");
      } else if (editing) saveGoal(text);
    }
  }, [lastTranscript, isMicEnabled, isMicMuted, isSpeaking, clearTranscript, todaysMiniGoals, editing, draft, navigate, speak, addMiniGoal, completeMiniGoal]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    saveGoal(draft);
  };

  return (
    <RoomLayout title="🛏️ Bedroom">
      {longGoal?.text.trim() && (
        <div className="rounded-lg border border-border bg-card p-4 text-card-foreground">
          <p className="text-lg break-words">Your focus: {longGoal.text}</p>
        </div>
      )}
      <section aria-labelledby="bedroom-goals-heading" className="space-y-4">
        <h2 id="bedroom-goals-heading" className="text-xl font-semibold">Today's goals</h2>
        {todaysMiniGoals.length > 0 ? (
          <ul className="space-y-3">
            {todaysMiniGoals.map((goal, index) => {
              const done = goal.status === "completed";
              return (
                <li key={goal.id}>
                  <Button
                    type="button"
                    variant="outline"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`Goal ${index + 1}: ${goal.text}${done ? " — Done" : goal.status === "rolled" ? " — from yesterday" : ""}`}
                    onClick={() => { if (!done) complete(goal.id, goal.text); }}
                    className={`h-auto min-h-[56px] w-full justify-start whitespace-normal gap-3 px-4 py-3 text-left text-lg text-foreground ${goal.status === "rolled" ? "bg-muted" : "bg-background"}`}
                  >
                    {done ? <SquareCheck aria-hidden="true" /> : <Square aria-hidden="true" />}
                    <span className="min-w-0 flex-1 break-words">
                      <span className={done ? "line-through" : ""}>{goal.text}</span>
                      {goal.status === "rolled" && <span className="block text-sm text-foreground">from yesterday</span>}
                    </span>
                    {done && <span className="shrink-0 text-base">✓ Done</span>}
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="space-y-4">
            <p className="text-lg">No goals set yet.</p>
            {!editing && <Button className="min-h-[56px] whitespace-normal text-lg" onClick={() => setEditing(true)}>Set your first goal</Button>}
          </div>
        )}
        {editing && (
          <form onSubmit={submit} className="space-y-3">
            <label htmlFor="bedroom-mini-goal" className="block text-lg">Your mini-goal</label>
            <Input ref={inputRef} id="bedroom-mini-goal" value={draft} onChange={(event) => setDraft(event.target.value)} className="min-h-[56px] text-lg md:text-lg" />
            <Button type="submit" className="min-h-[56px] text-lg">Save goal</Button>
          </form>
        )}
      </section>
      <p className="text-lg">{grounding}</p>
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>
    </RoomLayout>
  );
}