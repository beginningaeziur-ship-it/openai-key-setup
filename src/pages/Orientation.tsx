import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { RoomLayout, RoomSection } from "@/components/rooms/RoomLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMicrophone } from "@/contexts/MicrophoneContext";
import { detectCrisisSignal } from "@/engine/ventMode";
import { openSOS } from "@/hooks/useGlobalA11yShortcuts";
import { getDueCheckIn, getOrientationDay, getOrientationPrompt, getBranchQuestion, loadOrientationProfile, loadOrientationProgress, saveOrientationProgress, clearOrientationProfile, clearOrientationProgress, localDateISO, orientationAccess } from "@/engine/orientation";
import { getActionBlockers } from "@/engine/goalEngine";
import { useGoals } from "@/engine/useGoals";
import { persistence } from "@/lib/persistence";

export default function Orientation() {
  const [profile, setProfile] = useState(loadOrientationProfile);
  const [progress, setProgress] = useState(loadOrientationProgress);
  const { longGoal, store, todaysMiniGoals, addMiniGoal, approveAction, completeMiniGoal, rollMiniGoal, setLongGoal } = useGoals();
  const { disableMicrophone } = useMicrophone();
  const [now, setNow] = useState(() => new Date());
  const [reply, setReply] = useState("");
  const [draft, setDraft] = useState("");
  const [medium, setMedium] = useState("");
  const [micro, setMicro] = useState("");
  const [alternative, setAlternative] = useState("");
  const [dependency, setDependency] = useState("");
  const [strength, setStrength] = useState("");
  const [direction, setDirection] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { disableMicrophone(); const timer = window.setInterval(() => setNow(new Date()), 60000); return () => { clearInterval(timer); disableMicrophone(); }; }, [disableMicrophone]);
  const access = orientationAccess(Boolean(localStorage.getItem("sai_security_pin") || persistence.getPINHash()), localStorage.getItem("sai_tutorial_completed") === "true" || localStorage.getItem("sai_room_tour_completed") === "true");
  if (access) return <Navigate to={access} replace />;
  if (!profile) return <RoomLayout title="Ten-day orientation"><p>No orientation plan is saved.</p><Button asChild><Link to="/onboarding/intake">Open the gentler intake</Link></Button></RoomLayout>;
  const day = getOrientationDay(profile, now);
  const period = getDueCheckIn(profile, now);
  const today = localDateISO(now);
  const checkInKey = `${today}:${period}`;
  const prompt = getOrientationPrompt(day, profile.domains, period ?? "morning");
  const goalAsked = progress.goalDays.includes(today);
  const actions = longGoal?.mediumGoals.flatMap(m => m.microGoals.flatMap(c => c.miniGoals)).filter(a => a.text) ?? [];
  const firstActive = todaysMiniGoals.find(a => a.text && a.status !== "completed");
  const updateProgress = (next: typeof progress) => {
    if (!saveOrientationProgress(next)) { setError("This device could not save progress. Your raw answer was not sent or saved."); return; }
    setProgress(next); setError("");
  };
  const finishCheckIn = (deferred: boolean) => {
    if (detectCrisisSignal(reply)) { setReply(""); openSOS(); setAnnouncement("I'm staying with you. Use emergency services for immediate danger; SAI cannot make contact for you."); return; }
    setReply("");
    updateProgress({...progress, checkIns:{...progress.checkIns,[checkInKey]: deferred ? "deferred" : "acknowledged"}});
    setAnnouncement(deferred ? "Deferred without penalty. No answer was saved." : "Thank you for checking in. The answer was discarded; only check-in status was saved.");
  };
  const addStep = () => {
    if (goalAsked || !draft.trim()) return;
    if (longGoal?.scaffoldApproved) {
      if (!medium.trim() || !micro.trim()) { setError("Name a medium step and a micro step before approving this action, or defer for now."); return; }
      const chosen = dependency ? actions.find(a => a.id === dependency) : null;
      if (chosen && chosen.status !== "completed") { setError("That prerequisite is not completed yet. You can choose another route or defer."); return; }
      if (!longGoal.mediumGoals.some(m => (!m.text || m.text === medium.trim()) && m.microGoals.some(c => (!c.text || c.text === micro.trim()) && c.miniGoals.some(a => !a.text)))) { setError("This branch has no empty planning slot. Review another branch rather than adding a quota."); return; }
      approveAction({mediumText:medium,microText:micro,text:draft,scheduledDate:today,prerequisites:dependency?[dependency]:[],alternative});
    } else addMiniGoal(draft.trim(), today);
    updateProgress({...progress,goalDays:[...progress.goalDays,today]});
    setDraft(""); setAnnouncement("Your approved small action is on today's list. No failure penalty applies.");
  };
  const tomorrow = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  return <RoomLayout title="Ten-day orientation" subtitle="SAI is an AI companion, not a human or professional. Your choices guide the plan.">
    <RoomSection heading={day < 1 ? "Beginning tomorrow morning" : day > 10 ? "Collaborative plan review" : `Day ${day} of 10`}>
      <p>Start date: {profile.startDate}. Local check-ins: {profile.checkInTimes.join(", ")}. These are in-app prompts, not scheduled notifications.</p>
      <p>{profile.timelineMonths === 6 ? "Six months: more intensive pacing, always adjustable." : "Twelve months: gentler pacing, always adjustable."}</p>
      {day < 1 ? (
        <p>Rest for now. Orientation begins at your first chosen time tomorrow.</p>
      ) : (
        <>
          <p>{prompt.reflection}</p>
          {prompt.branch && <p>{prompt.branch}</p>}
          <p>Today's focus: {prompt.focus}.</p>
        </>
      )}
    </RoomSection>
    {day >= 1 && day <= 10 && (period ? <>
      <RoomSection heading={period === "morning" ? "Morning activation" : period === "afternoon" ? "Midday reinforcement" : "Evening compassionate review"}>
        {progress.checkIns[checkInKey] ? <p>This check-in was {progress.checkIns[checkInKey]}. Nothing further is required.</p> : <form className="space-y-3" onSubmit={e => {e.preventDefault();finishCheckIn(false);}}>
          <Label htmlFor="orientation-reply">{getBranchQuestion(day,profile.domains,period)}</Label>
          <Input id="orientation-reply" value={reply} onChange={e => setReply(e.target.value)} aria-describedby="reply-privacy" maxLength={300} />
          <p id="reply-privacy">Optional. This answer stays in memory while this screen is open and is discarded when you continue. Do not enter identifying numbers or trauma details.</p>
          <Button type="submit">Acknowledge and discard answer</Button><Button type="button" variant="outline" onClick={() => finishCheckIn(true)}>Defer this question without penalty</Button>
        </form>}
        {firstActive && <div className="space-y-3"><p>Today's small action: {firstActive.text}</p><Button type="button" onClick={() => { if (getActionBlockers(store,firstActive).length) {setError("A prerequisite needs review first.");return;} completeMiniGoal(firstActive.id);setAnnouncement("Done. Your effort counts."); }}>Mark action done</Button>{period === "evening" && <Button type="button" variant="outline" onClick={() => {rollMiniGoal(firstActive.id,localDateISO(tomorrow));setAnnouncement("Rescheduled to tomorrow without penalty.");}}>Carry this step to tomorrow</Button>}</div>}
      </RoomSection>
      {!goalAsked && <RoomSection heading="One small goal question for today">
        <p>{getOrientationPrompt(day,profile.domains,"morning").goalQuestion}</p>
        <form className="space-y-3" onSubmit={e=>{e.preventDefault();addStep();}}>
          {longGoal?.scaffoldApproved && <><Label htmlFor="orientation-medium">Medium step you approve</Label><Input id="orientation-medium" value={medium} onChange={e=>setMedium(e.target.value)} maxLength={180}/><Label htmlFor="orientation-micro">Micro step you approve</Label><Input id="orientation-micro" value={micro} onChange={e=>setMicro(e.target.value)} maxLength={180}/></>}
          <Label htmlFor="orientation-small-step">One small action you approve</Label><Input id="orientation-small-step" value={draft} onChange={e=>setDraft(e.target.value)} maxLength={180}/>
          {longGoal?.scaffoldApproved && <><Label htmlFor="orientation-dependency">Prerequisite action (optional)</Label><select id="orientation-dependency" value={dependency} onChange={e=>setDependency(e.target.value)} className="w-full min-h-[48px] rounded-lg bg-background text-foreground border border-border p-3 text-lg"><option value="">None needed</option>{actions.map(a=><option key={a.id} value={a.id}>{a.text} — {a.status}</option>)}</select><Label htmlFor="orientation-alternative">Accessible alternative you choose (optional)</Label><Input id="orientation-alternative" value={alternative} onChange={e=>setAlternative(e.target.value)} maxLength={180}/></>}
          <p>Approve only concise goal summaries you want retained on this device. Missing information is not guessed. The scaffold is flexible capacity, not a quota.</p>
          <Button type="submit" disabled={!draft.trim()}>Approve this small step</Button><Button type="button" variant="outline" onClick={()=>{updateProgress({...progress,goalDays:[...progress.goalDays,today]});setDraft("");setAnnouncement("Today's goal question deferred without penalty.");}}>Defer today's goal question</Button>
        </form>
      </RoomSection>}
    </> : <RoomSection heading="Before your morning check-in"><p>Your first check-in opens at {profile.checkInTimes[0]} local time. No action is required now.</p></RoomSection>)}
    <RoomSection heading="Strengths you choose to keep">
      <p>Keep a brief strength, skill, interest, or coping-tool summary only if you want. This is separate from the discarded check-in answer.</p>
      <Label htmlFor="orientation-strength">Optional safe summary</Label><Input id="orientation-strength" value={strength} maxLength={100} onChange={e=>setStrength(e.target.value)}/><Button type="button" disabled={!strength.trim()} onClick={()=>{updateProgress({...progress,strengths:[...progress.strengths,strength.trim()]});setStrength("");setAnnouncement("Your approved summary was saved on this device.");}}>Approve saving this summary</Button>
      <ul>{progress.strengths.map((s,i)=><li key={`${s}-${i}`} className="flex flex-wrap gap-3 items-center"><span>{s}</span><Button type="button" variant="outline" aria-label={`Remove saved summary ${i+1}`} onClick={()=>updateProgress({...progress,strengths:progress.strengths.filter((_,j)=>j!==i)})}>Remove</Button></li>)}</ul>
    </RoomSection>
    <RoomSection heading={day >= 10 ? "Review together by day ten" : "Flexible plan, open for review"}>
      <p>Your direction: {longGoal?.text || "No long-term goal approved yet"}. One long-term, 16 medium, 32 micro, and 64 mini-micro adaptable planning targets; use fewer or more where helpful.</p>
      <Label htmlFor="orientation-direction">Revised long-term direction (optional)</Label><Input id="orientation-direction" value={direction} maxLength={180} onChange={e=>setDirection(e.target.value)}/><Button type="button" onClick={()=>{if(direction.trim())setLongGoal(direction.trim());updateProgress({...progress,reviewed:true});setAnnouncement("Plan reviewed. Existing actions were preserved; unanswered questions remain optional.");}}>Approve plan review</Button>{progress.reviewed && <p>Review acknowledged. You can revise again at any time.</p>}
      <Button asChild variant="outline"><Link to="/support">Open my personalized support map</Link></Button><Button asChild variant="outline"><Link to="/bedroom">Open daily goals</Link></Button>
    </RoomSection>
    <RoomSection heading="Privacy and deletion">
      <p>No automatic professional sharing. Trusted names are optional names only; SAI cannot call or alert anyone. In immediate danger, use emergency services without waiting for a check-in; 988 offers US crisis support. If safe, you may contact a trusted person or move to a safer area yourself.</p>
      <p>Orientation retains only approved summaries, selected broad areas, names you approved, local schedule, and progress markers. Browser storage is not encrypted; backups and exports may remain. Chat or browser speech services have separate retention that this app cannot verify.</p>
      <Button type="button" variant="outline" onClick={()=>{clearOrientationProfile();clearOrientationProgress();setProfile(null);}}>Delete orientation profile and summaries</Button><p>Existing goals, PIN, notepad, and safety plan are preserved. Delete goals separately if you no longer want them.</p>
    </RoomSection>
    {error && <p role="alert">{error}</p>}<p role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
  </RoomLayout>;
}
