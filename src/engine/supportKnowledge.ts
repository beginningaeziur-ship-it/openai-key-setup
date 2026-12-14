export type SupportTopicId =
  | "medical" | "mental-health" | "disability" | "housing" | "safety-dv"
  | "judicial-reentry" | "employment" | "education" | "finances" | "relationships"
  | "transportation" | "benefits" | "consumer-advocacy";

export interface OfficialSource {
  label: string;
  url: string;
  jurisdiction: string;
  linkCheckedOn?: string;
}

export interface KnowledgeModule {
  id: SupportTopicId;
  title: string;
  supportSummary: string;
  advocacyBranch: string;
  branchQuestion: string;
  practicalChoices: string[];
  officialSources: OfficialSource[];
}

const us = "United States; confirm state, territorial, tribal, or local rules";
const checked = "2026-12-14";

/**
 * Original, non-clinical navigation summaries. These are not diagnostic or legal
 * advice and do not claim clinical validation. Branch questions require a user's
 * explicit selection; missing circumstances are never inferred.
 */
export const SUPPORT_KNOWLEDGE: KnowledgeModule[] = [
  {
    id: "medical", title: "Medical and healthcare",
    supportSummary: "Consider daily function, access, communication needs, and what you want from care—not just a condition label.",
    advocacyBranch: "Healthcare documentation, accessible communication, records, billing, complaints, and appeals.",
    branchQuestion: "Do you want care access, communication access, records, billing, or an appeal?",
    practicalChoices: ["Prepare one question for a clinician", "Request an accessible format or interpreter", "Ask the insurer or provider about its current appeal deadline"],
    officialSources: [{ label: "HealthCare.gov", url: "https://www.healthcare.gov/", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "mental-health", title: "Mental health and peer support",
    supportSummary: "Peer support can center respect, shared understanding, choice, resources, skills, and personally defined goals alongside professional care.",
    advocacyBranch: "Ask about communication preferences, reasonable accommodations, grievance routes, and a second opinion when available.",
    branchQuestion: "Would you like peer support, professional care, a communication accommodation, or help with a complaint?",
    practicalChoices: ["Identify one preferred way to communicate", "Ask about peer-support availability", "Write down what you want to happen next"],
    officialSources: [{ label: "SAMHSA peer support", url: "https://www.samhsa.gov/substance-use/recovery/peer-support-workers", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "disability", title: "Disability and accessibility",
    supportSummary: "Look at activities, participation, environment, and barriers together. The access need is not a personal failure.",
    advocacyBranch: "Document the barrier, make a specific accessible request, keep the response, and ask which grievance or appeal process applies.",
    branchQuestion: "Is the barrier communication, physical access, technology, policy, transport, or something else?",
    practicalChoices: ["Name the task you need to do", "Request the format or accommodation that works", "Keep dates and copies of the request and response"],
    officialSources: [{ label: "USAGov disability services", url: "https://www.usa.gov/disability-services", jurisdiction: us, linkCheckedOn: checked }, { label: "ADA.gov", url: "https://www.ada.gov/", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "housing", title: "Housing and shelter",
    supportSummary: "Safety, affordability, accessibility, location, and timing can all belong in a housing plan.",
    advocacyBranch: "Keep notices, photos, receipts, requests, and deadlines. Verify local tenant rules before acting.",
    branchQuestion: "Do you need immediate shelter, help preventing loss of housing, repairs, access, or an appeal?",
    practicalChoices: ["Check the date on any notice", "Ask a local housing counselor about options", "Request an accessible accommodation in writing"],
    officialSources: [{ label: "HUD housing counseling", url: "https://www.hud.gov/counseling", jurisdiction: us, linkCheckedOn: checked }, { label: "211 local services", url: "https://www.211.org/", jurisdiction: "United States and Canada; local availability varies", linkCheckedOn: checked }],
  },
  {
    id: "safety-dv", title: "Safety and domestic violence",
    supportSummary: "Safety planning follows your judgment and circumstances. You choose whether and how to contact support; SAI cannot contact anyone for you.",
    advocacyBranch: "Consider safer documentation, device privacy, advocates, protective options, and local legal advice without assuming leaving is immediately safest.",
    branchQuestion: "Would you like emotional support, a safer-area plan, an advocate, or legal information?",
    practicalChoices: ["Move to a safer area if you can", "Call the hotline when it is safe", "Ask an advocate about device and documentation safety"],
    officialSources: [{ label: "National Domestic Violence Hotline", url: "https://www.thehotline.org/", jurisdiction: "United States; 24/7 availability should be confirmed on the official site", linkCheckedOn: checked }],
  },
  {
    id: "judicial-reentry", title: "Judicial, legal, and reentry planning",
    supportSummary: "A plan can connect identification, housing, health, work, transportation, supervision responsibilities, and community support before deadlines.",
    advocacyBranch: "Track court or supervision requirements exactly, seek qualified legal advice, and ask about available reentry or legal-aid support.",
    branchQuestion: "Is the next need legal representation, a date or requirement, identification, housing, work, or supervision support?",
    practicalChoices: ["Record the official requirement and date", "Ask a lawyer before relying on a template", "Map one prerequisite such as ID or transport"],
    officialSources: [{ label: "USAGov legal aid", url: "https://www.usa.gov/legal-aid", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "employment", title: "Employment",
    supportSummary: "Work goals can account for interests, skills, energy, accommodations, schedules, benefits questions, and accessible transport.",
    advocacyBranch: "Document workplace requests and responses; current wage, discrimination, unemployment, and accommodation rules depend on the situation and jurisdiction.",
    branchQuestion: "Do you want job search, training, an accommodation, benefits guidance, or help with a workplace problem?",
    practicalChoices: ["Identify one workable task or schedule", "Request a specific accommodation", "Ask the relevant agency about current deadlines"],
    officialSources: [{ label: "US Department of Labor", url: "https://www.dol.gov/", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "education", title: "Education and training",
    supportSummary: "Learning plans can build on interests and strengths while addressing access, pacing, cost, technology, and transportation.",
    advocacyBranch: "Ask the school or program for its accommodation, grievance, appeal, financial-aid, and records procedures.",
    branchQuestion: "Do you want enrollment, financial aid, disability access, records, or a complaint route?",
    practicalChoices: ["Ask for the accommodation process", "List one prerequisite document", "Confirm the official deadline with the program"],
    officialSources: [{ label: "Federal Student Aid", url: "https://studentaid.gov/", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "finances", title: "Finances and banking",
    supportSummary: "Start with immediate essentials, safe access to money, fees, and the choices you control. Do not share account or card identifiers here.",
    advocacyBranch: "Keep statements and correspondence, dispute errors through the provider, and verify complaint routes. Direct Express issues use the official number on the card or its official site.",
    branchQuestion: "Is this about a budget, a bank or card problem, a benefit payment, or a formal dispute?",
    practicalChoices: ["Write the issue without account numbers", "Use the provider's official contact route", "Keep the complaint or dispute reference"],
    officialSources: [{ label: "CFPB complaints", url: "https://www.consumerfinance.gov/complaint/", jurisdiction: us, linkCheckedOn: checked }, { label: "Direct Express", url: "https://www.usdirectexpress.com/", jurisdiction: "US federal benefit card program; verify current program terms", linkCheckedOn: checked }],
  },
  {
    id: "relationships", title: "Relationships and family services",
    supportSummary: "Connection, boundaries, caregiving, communication, culture, and safety can all shape what support means.",
    advocacyBranch: "Family-service choices may include advocacy, mediation, counseling, benefits, or legal information; safety concerns need a separate safety plan.",
    branchQuestion: "Would you like communication support, caregiving help, family services, mediation, or legal information?",
    practicalChoices: ["Name one boundary or request", "Choose one safe person to contact yourself", "Ask a local agency about family-support services"],
    officialSources: [{ label: "Administration for Children and Families", url: "https://www.acf.hhs.gov/", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "transportation", title: "Transportation and relocation",
    supportSummary: "Plan around the actual trip, access needs, cost, timing, backup options, and whether relocation changes benefits or services.",
    advocacyBranch: "Ask transit or service providers about paratransit, reasonable modification, complaint, and relocation procedures and keep responses.",
    branchQuestion: "Is the need a single trip, ongoing transport, vehicle access, paratransit, or relocation planning?",
    practicalChoices: ["List the trip and access requirement", "Ask about an accessible alternative", "Confirm whether a move changes any service or benefit"],
    officialSources: [{ label: "Federal Transit Administration ADA", url: "https://www.transit.dot.gov/regulations-and-guidance/civil-rights-ada/ada-regulations", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "benefits", title: "Benefits, SSA, and Direct Express",
    supportSummary: "Benefits questions depend on program, work history, income, living arrangements, disability rules, and current agency decisions. SAI does not determine eligibility.",
    advocacyBranch: "Read the official notice, record the stated deadline, request accessible formats, and use SSA's current appeal process or the card's official support route.",
    branchQuestion: "Do you need an application, a notice explained, an appeal route, a payment issue, or Direct Express support?",
    practicalChoices: ["Read the program and date on the notice", "Ask SSA to confirm the appeal deadline", "Keep confirmation numbers outside this app if you choose"],
    officialSources: [{ label: "Social Security Administration", url: "https://www.ssa.gov/", jurisdiction: us, linkCheckedOn: checked }, { label: "USAGov benefits", url: "https://www.usa.gov/benefits", jurisdiction: us, linkCheckedOn: checked }],
  },
  {
    id: "consumer-advocacy", title: "Consumer, insurance, and civil-rights advocacy",
    supportSummary: "A clear record can help: what happened, when, what you requested, the response, and what resolution you want.",
    advocacyBranch: "Consumer and retail complaints, insurance appeals, regulators, civil-rights agencies, and congressional constituent services may apply in different circumstances; none guarantees an outcome.",
    branchQuestion: "Is this a retail issue, insurance appeal, discrimination concern, regulator complaint, or request for constituent help?",
    practicalChoices: ["Keep the receipt, policy, notice, or decision", "Ask for the internal complaint or appeal route", "Use the official regulator or elected representative's constituent-services site when applicable"],
    officialSources: [{ label: "State consumer protection offices", url: "https://www.usa.gov/state-consumer", jurisdiction: us, linkCheckedOn: checked }, { label: "USAGov elected officials", url: "https://www.usa.gov/elected-officials", jurisdiction: "United States; constituent services are not legal appeals", linkCheckedOn: checked }, { label: "DOJ Civil Rights Division", url: "https://www.justice.gov/crt", jurisdiction: us, linkCheckedOn: checked }],
  },
];

export const FRAMEWORK_REFERENCES = [
  { label: "WHO ICF", url: "https://icd.who.int/browse/releases/icf/en", summary: "Functioning, activities, participation, health, and environment are considered together." },
  { label: "SAMHSA peer support competencies", url: "https://www.samhsa.gov/substance-use/recovery/peer-support-workers/core-competencies", summary: "Respect, mutuality, resources, skills, advocacy, and personally defined goals guide peer support." },
  { label: "SAMHSA motivational interviewing advisory", url: "https://library.samhsa.gov/sites/default/files/PEP20-02-02-014.pdf", summary: "Empathy, reflection, autonomy, and the person's own reasons guide change conversations." },
] as const;

export function getKnowledgeModule(id: string): KnowledgeModule | undefined {
  return SUPPORT_KNOWLEDGE.find((module) => module.id === id);
}
