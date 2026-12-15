import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { RoomLayout } from "@/components/rooms/RoomLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMicrophone } from "@/contexts/MicrophoneContext";
import { detectCrisisSignal } from "@/engine/ventMode";
import { openSOS } from "@/hooks/useGlobalA11yShortcuts";
import {
  BROAD_DOMAIN_QUESTIONS,
  DEFAULT_CHECK_IN_TIMES,
  createOrientationProfile,
  parseConversationalTimes,
  saveOrientationProfile,
  orientationAccess,
  isOrderedSchedule,
  type BroadDomain,
  type OrientationProfile,
  type TimelineMonths,
} from "@/engine/orientation";
import { mergeFlexibleScaffold } from "@/engine/goalScaffold";
import { useGoals } from "@/engine/useGoals";
import { persistence } from "@/lib/persistence";

const DOMAINS = Object.keys(BROAD_DOMAIN_QUESTIONS) as BroadDomain[];

type IntakeStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export default function ConsentIntake() {
  const navigate = useNavigate();
  const { approveGoalScaffold, longGoal } = useGoals();
  const { isMicEnabled, isMicMuted, enableMicrophone, disableMicrophone, toggleMute, lastTranscript, clearTranscript } = useMicrophone();
  const [step, setStep] = useState<IntakeStep>(0);
  const [domains, setDomains] = useState<BroadDomain[]>([]);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [trustedNames, setTrustedNames] = useState(["", ""]);
  const [goalIdea, setGoalIdea] = useState("");
  const [timelineMonths, setTimelineMonths] = useState<TimelineMonths>(12);
  const [customTimes, setCustomTimes] = useState(false);
  const [checkInTimes, setCheckInTimes] = useState<[string, string, string]>([...DEFAULT_CHECK_IN_TIMES]);
  const [communicationStyle, setCommunicationStyle] = useState<"reflective" | "direct">("reflective");
  const [askBeforeResources, setAskBeforeResources] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  const questionRef = useRef<HTMLHeadingElement>(null);
  const accessRoute = orientationAccess(Boolean(localStorage.getItem("sai_security_pin") || persistence.getPINHash()), localStorage.getItem("sai_tutorial_completed") === "true" || localStorage.getItem("sai_room_tour_completed") === "true");
  useEffect(() => { disableMicrophone(); return () => { disableMicrophone(); window.speechSynthesis?.cancel(); }; }, [disableMicrophone]);
  useEffect(() => { questionRef.current?.focus(); }, [step]);

  const domain = step < 4 ? DOMAINS[step] : null;
  const question = domain
    ? BROAD_DOMAIN_QUESTIONS[domain].question
    : step === 4
      ? "Would you like to name one or two familiar, trusted people? Names only—no contact details."
      : step === 5
        ? "What is one tentative goal idea? It can change, and you can skip this."
        : step === 6
          ? "Would a six-month or twelve-month planning horizon feel better?"
          : step === 7
            ? "When should local daily check-ins happen? The default is 8 AM, noon, and 9 PM."
            : "Review your choices. Nothing is saved until you approve.";

  const next = () => {
    setError("");
    if (step === 7 && !isOrderedSchedule(checkInTimes)) { setError("Choose three valid local times in morning-to-evening order."); return; }
    disableMicrophone();
    setExamplesOpen(false);
    setStep((current) => Math.min(8, current + 1) as IntakeStep);
  };

  const back = () => {
    setError("");
    setExamplesOpen(false);
    setStep((current) => Math.max(0, current - 1) as IntakeStep);
  };

  const chooseDomain = (include: boolean) => {
    if (!domain) return;
    setDomains((current) => include ? [...new Set([...current, domain])] : current.filter(d => d !== domain));
    next();
  };

  const readQuestion = async () => {
    disableMicrophone();
    if (!window.speechSynthesis) { setAnnouncement("Speech is unavailable. The full question is available as text."); return; }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(question));
  };

  const answerByVoice = async () => {
    if (window.speechSynthesis?.speaking) { setAnnouncement("Stop the spoken question before answering."); return; }
    if (!isMicEnabled) { const allowed = await enableMicrophone(); if (!allowed) { setError("Microphone unavailable. You can use all text controls below."); return; } }
    else if (isMicMuted) toggleMute();
    setAnnouncement(`Listening only while you answer: ${question}`);
  };

  useEffect(() => {
    if (!lastTranscript || !isMicEnabled || isMicMuted) return;
    const transcript = lastTranscript.trim();
    const lower = transcript.toLowerCase();
    clearTranscript();
    disableMicrophone();
    if (detectCrisisSignal(transcript)) {
      setAnnouncement("I’m staying with you. Emergency choices are open now; SAI cannot make contact for you.");
      openSOS();
      return;
    }
    if (domain) {
      if (/examples?/.test(lower)) {
        setExamplesOpen(true);
        setAnnouncement("Examples opened. They are only examples, not a checklist.");
      } else if (/^(yes|include|support here|that would help)/.test(lower)) chooseDomain(true);
      else if (/^(no|skip|not now|pass)/.test(lower)) chooseDomain(false);
      else setError("You can say include this, skip, or examples.");
      return;
    }
    if (step === 4) {
      if (/^(skip|no names|not now)/.test(lower)) next();
      else {
        const names = transcript.replace(/^(names?|trusted people)\s*/i, "").split(/\s+and\s+|\s*,\s*/).map((name) => name.trim()).filter(Boolean).slice(0, 2);
        setTrustedNames([names[0] ?? "", names[1] ?? ""]);
        setAnnouncement("Names are ready to review. They are not saved yet.");
      }
      return;
    }
    if (step === 5) {
      if (/^(skip|no goal|not now)/.test(lower)) next();
      else {
        setGoalIdea(transcript.replace(/^(my goal is|goal|set goal)\s*/i, ""));
        setAnnouncement("Your goal idea is ready to review. It is not saved yet.");
      }
      return;
    }
    if (step === 6) {
      if (/\b(six|6)\b/.test(lower)) { setTimelineMonths(6); next(); }
      else if (/\b(twelve|12)\b/.test(lower)) { setTimelineMonths(12); next(); }
      else setError("Say six months for more intensive pacing, or twelve months for gentler pacing.");
      return;
    }
    if (step === 7) {
      if (/default/.test(lower)) { setCheckInTimes([...DEFAULT_CHECK_IN_TIMES]); setCustomTimes(false); next(); }
      else {
        const parsed = parseConversationalTimes(transcript);
        if (parsed) { setCheckInTimes(parsed); setCustomTimes(true); next(); }
        else setError("Say three times, for example: 8 AM, noon, and 9 PM.");
      }
      return;
    }
    if (step === 8 && /(approve|start|finish|save)/.test(lower)) finish();
    else if (step === 8 && /(change|back)/.test(lower)) setStep(0);
    // Voice handlers intentionally use the current question only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastTranscript, isMicEnabled, isMicMuted]);

  const finish = () => {
    const profile: OrientationProfile = createOrientationProfile({
      domains,
      trustedNames,
      goalIdea: goalIdea.trim(),
      timelineMonths,
      checkInTimes,
      communicationStyle,
      askBeforeResources,
    });
    if (!saveOrientationProfile(profile)) { setError("Your choices could not be saved on this device. Nothing was sent. Check browser storage before trying again."); return; }
    if (profile.goalIdea) approveGoalScaffold(mergeFlexibleScaffold(longGoal, profile.goalIdea, profile.timelineMonths));
    navigate("/orientation");
  };

  if (accessRoute) return <Navigate to={accessRoute} replace />;

  return (
    <RoomLayout title="A gentler start" subtitle="One optional question at a time. Broad choices only; no diagnosis checklist.">
      <div className="flex flex-wrap gap-3" aria-label="Question controls">
        <Button type="button" variant="outline" onClick={readQuestion}><Volume2 aria-hidden="true" /> Read question aloud</Button>
        <Button type="button" variant="outline" onClick={() => { window.speechSynthesis?.cancel(); disableMicrophone(); setAnnouncement("Speech and microphone stopped."); }}>Stop speech and microphone</Button>
        <Button type="button" variant="outline" onClick={answerByVoice} aria-label={isMicEnabled && !isMicMuted ? "Microphone ready for your answer" : "Answer this question by voice"}>
          {isMicEnabled && !isMicMuted ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />} Answer by voice
        </Button>
      </div>
      <p className="text-base text-muted-foreground">Step {step + 1} of 9. You can go back or skip optional answers.</p>
      <section aria-labelledby="intake-question" className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <h2 ref={questionRef} tabIndex={-1} id="intake-question" className="text-2xl font-semibold">{question}</h2>
        {domain && (
          <>
            <Button type="button" variant="ghost" aria-expanded={examplesOpen} aria-controls="domain-examples" onClick={() => setExamplesOpen((open) => !open)}>
              {examplesOpen ? "Hide examples" : "Show examples only if I want them"}
            </Button>
            {examplesOpen && <div id="domain-examples" className="rounded-xl bg-background p-4 text-lg">{BROAD_DOMAIN_QUESTIONS[domain].examples.map((example) => <p key={example}>{example}</p>)}</div>}
            <div className="grid gap-3">
              <Button type="button" onClick={() => chooseDomain(true)}>Include this broad area</Button>
              <Button type="button" variant="outline" onClick={() => chooseDomain(false)}>Skip this question</Button>
            </div>
          </>
        )}
        {step === 4 && (
          <div className="space-y-4">
            {[0, 1].map((index) => <div key={index} className="space-y-2">
              <Label htmlFor={`trusted-name-${index + 1}`}>Trusted familiar name {index + 1} (optional)</Label>
              <Input id={`trusted-name-${index + 1}`} value={trustedNames[index]} maxLength={80} autoComplete="off" onChange={(event) => setTrustedNames((names) => names.map((name, i) => i === index ? event.target.value : name))} />
            </div>)}
            <p className="text-base text-muted-foreground">SAI cannot call, text, or alert these people. You stay in control of any contact.</p>
            <Button type="button" onClick={next}>Continue with these names or no names</Button>
          </div>
        )}
        {step === 5 && (
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); next(); }}>
            <Label htmlFor="tentative-goal">One tentative goal idea (optional)</Label>
            <Input id="tentative-goal" value={goalIdea} maxLength={180} onChange={(event) => setGoalIdea(event.target.value)} aria-describedby="goal-privacy" />
            <p id="goal-privacy" className="text-base text-muted-foreground">Only the approved goal idea is retained, not a conversation transcript.</p>
            <Button type="submit">Continue</Button>
          </form>
        )}
        {step === 6 && (
          <fieldset className="space-y-3">
            <legend className="sr-only">Planning timeline</legend>
            <Button type="button" variant={timelineMonths === 6 ? "default" : "outline"} aria-pressed={timelineMonths === 6} onClick={() => { setTimelineMonths(6); next(); }}>Six months — more intensive pacing</Button>
            <Button type="button" variant={timelineMonths === 12 ? "default" : "outline"} aria-pressed={timelineMonths === 12} onClick={() => { setTimelineMonths(12); next(); }}>Twelve months — gentler pacing</Button>
          </fieldset>
        )}
        {step === 7 && (
          <div className="space-y-4">
            <Button type="button" variant={!customTimes ? "default" : "outline"} onClick={() => { setCheckInTimes([...DEFAULT_CHECK_IN_TIMES]); setCustomTimes(false); }}>Use 8:00 AM, noon, and 9:00 PM</Button>
            <Button type="button" variant={customTimes ? "default" : "outline"} aria-expanded={customTimes} onClick={() => setCustomTimes(true)}>Choose custom local times</Button>
            {customTimes && <fieldset className="grid gap-4 sm:grid-cols-3">
              <legend className="mb-2 text-lg">Custom check-in times</legend>
              {["Morning", "Afternoon", "Evening"].map((label, index) => <div key={label} className="space-y-2">
                <Label htmlFor={`check-in-${index}`}>{label}</Label>
                <Input id={`check-in-${index}`} type="time" value={checkInTimes[index]} onChange={(event) => setCheckInTimes((times) => times.map((time, i) => i === index ? event.target.value : time) as [string, string, string])} />
              </div>)}
            </fieldset>}
            <Button type="button" onClick={next}>Use these local check-in times</Button>
          </div>
        )}
        {step === 8 && (
          <div className="space-y-5">
            <dl className="space-y-2 text-lg">
              <div><dt className="inline font-semibold">Broad areas: </dt><dd className="inline">{domains.length ? domains.join(", ") : "None selected"}</dd></div>
              <div><dt className="inline font-semibold">Trusted names: </dt><dd className="inline">{trustedNames.filter(Boolean).join(", ") || "None saved"}</dd></div>
              <div><dt className="inline font-semibold">Tentative goal: </dt><dd className="inline">{goalIdea || "No goal yet"}</dd></div>
              <div><dt className="inline font-semibold">Timeline: </dt><dd className="inline">{timelineMonths} months; {timelineMonths === 6 ? "more intensive" : "gentler"}</dd></div>
              <div><dt className="inline font-semibold">Local check-ins: </dt><dd className="inline">{checkInTimes.join(", ")}</dd></div>
            </dl>
            <fieldset className="space-y-3"><legend className="text-lg font-semibold">How should SAI communicate?</legend>
              <Button type="button" variant={communicationStyle === "reflective" ? "default" : "outline"} aria-pressed={communicationStyle === "reflective"} onClick={() => setCommunicationStyle("reflective")}>Warm and reflective</Button>
              <Button type="button" variant={communicationStyle === "direct" ? "default" : "outline"} aria-pressed={communicationStyle === "direct"} onClick={() => setCommunicationStyle("direct")}>Clear and direct</Button>
            </fieldset>
            <label className="flex min-h-[48px] items-start gap-3 text-lg"><input type="checkbox" className="mt-1 h-6 w-6" checked={askBeforeResources} onChange={(event) => setAskBeforeResources(event.target.checked)} /> Ask before adding resources to my goal path</label>
            <p className="text-base text-muted-foreground">Orientation begins tomorrow morning and lasts ten days. Sixteen medium, thirty-two micro, and sixty-four mini-micro slots are a flexible scaffold—not quotas. Empty steps require your input and approval.</p>
            <p className="text-base text-muted-foreground">Saved only on this device: broad areas, names you entered, goal, times, and preferences. Please do not enter trauma details, phone numbers, addresses, or identifiers. Browser speech recognition may use your browser provider; use text controls if you prefer. Local deletion cannot remove browser backups, exported copies, or anything you separately shared.</p>
            <div className="grid gap-3"><Button type="button" onClick={finish}>Approve and start orientation</Button><Button type="button" variant="outline" onClick={() => setStep(0)}>Change my answers</Button></div>
          </div>
        )}
        {error && <p role="alert" className="rounded-lg border border-destructive bg-background p-3 text-lg">{error}</p>}
      </section>
      <div className="flex flex-wrap gap-3">{step > 0 && <Button type="button" variant="outline" onClick={back}>Back</Button>}{step === 4 || step === 5 ? <Button type="button" variant="ghost" onClick={next}>Skip for now</Button> : null}</div>
      <p role="status" aria-live="polite" aria-atomic="true" className="min-h-6 text-base">{announcement}</p>
      <p className="text-base text-muted-foreground">If you are in immediate danger, contact local emergency services. SAI cannot contact them for you. The SOS button remains available.</p>
    </RoomLayout>
  );
}
