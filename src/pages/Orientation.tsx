import { useState } from "react";
import { Link } from "react-router-dom";
import { RoomLayout, RoomSection } from "@/components/rooms/RoomLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCheckInPeriod, getOrientationDay, getOrientationPrompt, loadOrientationProfile, localDateISO } from "@/engine/orientation";
import { useGoals } from "@/engine/useGoals";

function tomorrowISO(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return localDateISO(date);
}

export default function Orientation() {
  const [profile] = useState(loadOrientationProfile);
  const { todaysMiniGoals, addMiniGoal, completeMiniGoal, rollMiniGoal } = useGoals();
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");

  if (!profile) {
    return <RoomLayout title="Ten-day orientation" subtitle="Your choices come first."><p className="text-lg">No orientation plan is set up yet.</p><Button asChild><Link to="/onboarding/intake">Open the gentler intake</Link></Button></RoomLayout>;
  }

  const day = getOrientationDay(profile);
  const period = getCheckInPeriod(profile.checkInTimes);
  const prompt = getOrientationPrompt(Math.min(10, Math.max(1, day)), profile.domains, period);
  const activeGoals = todaysMiniGoals.filter((goal) => goal.text.trim());
  const firstActive = activeGoals.find((goal) => goal.status !== "completed");

  const addStep = () => {
    const text = draft.trim();
    if (!text) return;
    addMiniGoal(text, localDateISO());
    setDraft("");
    setAnnouncement("Your approved small step is on today’s list. You can change it later.");
  };

  return (
    <RoomLayout title="Ten-day orientation" subtitle="One reflection and one small choice at a time. No missed-step penalty.">
      <RoomSection heading={day === 0 ? "Beginning tomorrow morning" : day > 10 ? "Orientation complete" : `Day ${day} of 10 · ${period}`}>
        <p className="text-lg">Start date: {profile.startDate}. Local check-ins: {profile.checkInTimes.join(", ")}.</p>
        {day === 0 ? <p className="text-lg">Rest for now. Your first morning activation will be available tomorrow.</p> : day > 10 ? <><p className="text-lg">You finished the ten-day orientation. Your goals and choices remain editable.</p><Button asChild><Link to="/bedroom">Continue in Bedroom</Link></Button></> : <>
          <p className="text-xl">{prompt.reflection}</p>
          {prompt.branch && <p className="text-lg text-muted-foreground">{prompt.branch}</p>}
          <p className="text-lg">Today’s focus: {prompt.focus}. A six- or twelve-month plan is a direction, not a deadline.</p>
        </>}
      </RoomSection>

      {day >= 1 && day <= 10 && <>
        <RoomSection heading={period === "morning" ? "Morning activation" : period === "afternoon" ? "Afternoon reinforcement" : "Evening compassionate rollover"}>
          <h3 className="text-xl">{prompt.goalQuestion}</h3>
          {firstActive && <div className="rounded-xl border border-border bg-background p-4"><p className="text-lg">Current small step: {firstActive.text}</p>{period === "evening" ? <div className="mt-3 grid gap-3"><Button type="button" onClick={() => { rollMiniGoal(firstActive.id, tomorrowISO()); setAnnouncement("Moved to tomorrow without a failure marker or penalty."); }}>Carry this step to tomorrow</Button><Button type="button" variant="outline" onClick={() => setAnnouncement("Left here without penalty. Rest is allowed.")}>Leave it here without penalty</Button></div> : <Button type="button" className="mt-3" onClick={() => { completeMiniGoal(firstActive.id); setAnnouncement("Step acknowledged. Small steps count."); }}>Mark this small step done</Button>}</div>}
          <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); addStep(); }}>
            <Label htmlFor="orientation-small-step">One small step you approve for today</Label>
            <Input id="orientation-small-step" value={draft} maxLength={180} onChange={(event) => setDraft(event.target.value)} aria-describedby="orientation-step-help" />
            <p id="orientation-step-help" className="text-base text-muted-foreground">Nothing is added until you select Approve. No missing details are guessed.</p>
            <Button type="submit" disabled={!draft.trim()}>Approve this small step</Button>
          </form>
        </RoomSection>
        {period === "evening" && profile.trustedNames.length > 0 && <RoomSection heading="Your chosen familiar names"><p className="text-lg">If you want contact, you can reach out to {profile.trustedNames.join(" or ")} yourself. SAI cannot call, text, or alert them.</p></RoomSection>}
      </>}

      <RoomSection heading="Flexible goal scaffold" note="One long-term stabilization goal, sixteen medium slots, thirty-two micro slots, and sixty-four mini-micro slots. Use only what helps; these are not quotas.">
        <p className="text-lg">Your direction: {profile.goalIdea || "No long-term goal approved yet"}.</p>
        <p className="text-lg">Timeline: {profile.timelineMonths} months ({profile.timelineMonths === 6 ? "more intensive" : "gentler"}). Dependencies and prerequisites are checked before a step is proposed; accessible alternatives can replace any route.</p>
        <Button asChild variant="outline"><Link to="/support">Open my personalized support map</Link></Button>
      </RoomSection>
      <p role="status" aria-live="polite" aria-atomic="true" className="min-h-6 text-lg">{announcement}</p>
      <p className="text-base text-muted-foreground">SAI bridges between you and professionals; SAI does not diagnose or replace them. No professional sharing happens automatically.</p>
    </RoomLayout>
  );
}
