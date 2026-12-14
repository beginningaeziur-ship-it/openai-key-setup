import { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { RoomLayout, RoomSection } from "@/components/rooms/RoomLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FRAMEWORK_REFERENCES, SUPPORT_KNOWLEDGE, type KnowledgeModule } from "@/engine/supportKnowledge";
import { getPersonalizedModules, loadSupportPath, saveSupportPath } from "@/engine/supportPath";
import { useGoals } from "@/engine/useGoals";

const VAULT_KEY = "sai_document_vault";
interface VaultEntry { id: string; text: string }
function loadVault(): VaultEntry[] {
  try { return JSON.parse(localStorage.getItem(VAULT_KEY) ?? "[]") as VaultEntry[]; } catch { return []; }
}

function SourceLinks({ module }: { module: KnowledgeModule }) {
  return <ul className="space-y-2">{module.officialSources.map((source) => <li key={source.url}>
    <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center gap-2 rounded-lg px-2 text-lg text-accent underline underline-offset-4">
      {source.label}<ExternalLink className="h-5 w-5" aria-hidden="true" /><span className="sr-only"> (opens in a new window)</span>
    </a>
    <p className="text-base text-muted-foreground">{source.jurisdiction}. {source.linkCheckedOn ? `Link checked ${source.linkCheckedOn}; ` : "Link date not verified; "}confirm current rules, availability, and deadlines with the official source.</p>
  </li>)}</ul>;
}

export default function SupportResourceRoom() {
  const { longGoal } = useGoals();
  const [path, setPath] = useState<string[]>(loadSupportPath);
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [entries, setEntries] = useState<VaultEntry[]>(loadVault);
  const [draft, setDraft] = useState("");

  useEffect(() => saveSupportPath(path), [path]);
  useEffect(() => { try { localStorage.setItem(VAULT_KEY, JSON.stringify(entries)); } catch { /* Session-only fallback. */ } }, [entries]);

  const filtered = useMemo(() => SUPPORT_KNOWLEDGE.filter((module) => `${module.title} ${module.supportSummary} ${module.advocacyBranch}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const personalized = getPersonalizedModules(path);
  const actualTasks = longGoal?.mediumGoals.flatMap((medium) => medium.microGoals.flatMap((micro) => micro.miniGoals.filter((mini) => mini.text.trim()).map((mini) => ({ ...mini, prerequisiteApproved: micro.guidance?.approved !== false })))) ?? [];

  const togglePath = (id: string) => {
    const adding = !path.includes(id);
    setPath((current) => adding ? [...current, id] : current.filter((item) => item !== id));
    setAnnouncement(adding ? "Added to your personalized goal path. No information was shared." : "Removed from your personalized goal path.");
  };

  const addDocument = () => {
    const text = draft.trim();
    if (!text) return;
    setEntries((current) => [...current, { id: crypto.randomUUID(), text }]);
    setDraft("");
    setAnnouncement("Document label added on this device. No document number was requested or uploaded.");
  };

  const directory = (area: "support" | "advocacy") => <div className="space-y-4">
    <div className="space-y-2"><Label htmlFor={`directory-search-${area}`}>Search the full {area} directory</Label><Input id={`directory-search-${area}`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try housing, SSA, transport, insurance, or rights" /></div>
    <p className="text-base text-muted-foreground">Everyone can open the full directory. Adding a topic to your goal path is optional and never automatic.</p>
    <ul className="space-y-4">{filtered.map((module) => <li key={module.id} className="rounded-2xl border border-border bg-card p-4">
      <h3 className="text-xl font-semibold">{module.title}</h3>
      <p className="mt-2 text-lg">{area === "support" ? module.supportSummary : module.advocacyBranch}</p>
      <details className="mt-3 rounded-xl bg-background p-3"><summary className="min-h-[48px] cursor-pointer py-2 text-lg font-medium">Choices and branch question</summary><p className="mt-2 text-lg">{module.branchQuestion}</p><ul className="mt-2 list-disc space-y-2 pl-6 text-lg">{module.practicalChoices.map((choice) => <li key={choice}>{choice}</li>)}</ul><p className="mt-3 text-base text-muted-foreground">Keep relevant dates, decisions, accessible requests, and responses. Complaints, appeals, advocates, regulators, and congressional constituent services have different roles and do not promise an outcome.</p></details>
      <details className="mt-3 rounded-xl bg-background p-3"><summary className="min-h-[48px] cursor-pointer py-2 text-lg font-medium">Official sources and date checks</summary><div className="mt-2"><SourceLinks module={module} /></div></details>
      <Button type="button" className="mt-3" variant={path.includes(module.id) ? "outline" : "default"} aria-pressed={path.includes(module.id)} onClick={() => togglePath(module.id)}>{path.includes(module.id) ? "Remove from my goal path" : "Add to my goal path"}</Button>
    </li>)}</ul>
    {filtered.length === 0 && <p role="status" className="text-lg">No directory topic matches that search. Try a broader term; no local resource has been invented.</p>}
  </div>;

  return (
    <RoomLayout title="Support Resource Room" subtitle="Support and Advocacy together. General official directories for everyone; a separate personalized map only with your approval.">
      <RoomSection heading="Immediate safety"><p className="text-lg">If you are in immediate danger, contact local emergency services. For US crisis support, call or text <a className="text-accent underline" href="tel:988">988</a>. SAI cannot make contact for you and will not reject you for asking for help.</p><a className="inline-flex min-h-[48px] items-center text-lg text-accent underline" href="https://www.thehotline.org/" target="_blank" rel="noreferrer">National Domestic Violence Hotline — official safety and support options<span className="sr-only"> (opens in a new window)</span></a></RoomSection>

      <RoomSection heading="My personalized expandable goal path" note="Only approved goals, small actions, and topics you add appear here. It expands as tasks arise; broad intake answers never create assumptions.">
        <p className="text-lg">Long-term direction: {longGoal?.text || "No goal approved yet"}.</p>
        {longGoal?.scaffoldApproved && <p className="text-base text-muted-foreground">The 1/16/32/64 scaffold is approved as flexible capacity. Empty slots stay hidden and are not missed quotas.</p>}
        {actualTasks.length > 0 ? <ul className="space-y-3">{actualTasks.map((task) => <li key={task.id} className="rounded-xl bg-background p-3"><p className="text-lg">{task.text}</p><p className="text-base text-muted-foreground">Scheduled: {task.scheduledDate || "not scheduled"}. {task.prerequisiteApproved ? "Prerequisites: reviewed or none recorded." : "Prerequisite approval is still needed."} Accessible alternatives can be chosen before acting.</p></li>)}</ul> : <p className="text-lg">No small actions approved yet.</p>}
        {personalized.length > 0 ? <ul className="space-y-3">{personalized.map((module) => <li key={module.id}><details className="rounded-xl bg-background p-3"><summary className="min-h-[48px] cursor-pointer py-2 text-lg font-medium">{module.title}</summary><p className="mt-2 text-lg">{module.branchQuestion}</p><SourceLinks module={module} /></details></li>)}</ul> : <p className="text-lg">No support topics added yet. Choose any topic below.</p>}
      </RoomSection>

      <Tabs defaultValue="support" className="w-full"><TabsList className="grid h-auto w-full grid-cols-2"><TabsTrigger value="support" className="min-h-[48px] text-lg">Support</TabsTrigger><TabsTrigger value="advocacy" className="min-h-[48px] text-lg">Advocacy</TabsTrigger></TabsList><TabsContent value="support">{directory("support")}</TabsContent><TabsContent value="advocacy">{directory("advocacy")}</TabsContent></Tabs>

      <RoomSection heading="On-device document labels" note="Preserved local vault. List document names only—not ID, account, Social Security, or card numbers. Nothing is uploaded.">
        <Label htmlFor="document-label">Document label</Label><Input id="document-label" value={draft} maxLength={100} onChange={(event) => setDraft(event.target.value)} placeholder="For example: benefits decision letter" /><Button type="button" onClick={addDocument} disabled={!draft.trim()}>Add document label</Button>
        <ul className="space-y-2">{entries.map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background p-3"><span className="text-lg">{entry.text}</span><Button type="button" variant="outline" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))} aria-label={`Remove ${entry.text} from on-device document labels`}>Remove</Button></li>)}</ul>
      </RoomSection>

      <RoomSection heading="Framework references and scope" note="Original summaries only; no claim of clinical validation. SAI bridges between professionals and does not diagnose or replace them.">
        <ul className="space-y-3">{FRAMEWORK_REFERENCES.map((reference) => <li key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer" className="text-lg text-accent underline">{reference.label}<span className="sr-only"> (opens in a new window)</span></a><p className="text-base text-muted-foreground">{reference.summary}</p></li>)}</ul>
        <p className="text-base text-muted-foreground">Planning also draws on rehabilitation participation, person-centered care, and reentry coordination principles. Knowledge coverage has not received clinical or jurisdiction-specific legal review.</p>
      </RoomSection>
      <p role="status" aria-live="polite" aria-atomic="true" className="min-h-6 text-base">{announcement}</p>
    </RoomLayout>
  );
}
