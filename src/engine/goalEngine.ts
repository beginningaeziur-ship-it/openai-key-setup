/**
 * AEZUIR Goal Fracturing Engine — logic + persistence only.
 *
 * Hierarchy: LongGoal → MediumGoal[] → MicroGoal[] → MiniMicroGoal[]
 * Storage:   localStorage key "sai_goals"
 *
 * Positive-reinforcement rule: uncompleted mini-micro goals from yesterday
 * are rescheduled to today with status "rolled". No failure marker, no
 * penalty — the user simply gets another chance.
 */

export type GoalStatus = "active" | "completed" | "rolled";

export interface GoalGuidance {
  approved: boolean;
  prerequisites: string[];
  accessibleAlternatives: string[];
  missingInformation: string[];
}

export interface MiniMicroGoal {
  id: string;
  text: string;
  status: GoalStatus;
  scheduledDate: string; // Local ISO date string YYYY-MM-DD; empty for unplanned scaffold slots
  completedAt?: string;
  guidance?: GoalGuidance;
}

export interface MicroGoal {
  id: string;
  text: string;
  status: GoalStatus;
  miniGoals: MiniMicroGoal[];
  guidance?: GoalGuidance;
}

export interface MediumGoal {
  id: string;
  text: string;
  status: GoalStatus;
  microGoals: MicroGoal[];
  guidance?: GoalGuidance;
}

export interface LongGoal {
  id: string;
  text: string;
  status: GoalStatus;
  createdAt: string;
  mediumGoals: MediumGoal[];
  timelineMonths?: 6 | 12;
  scaffoldApproved?: boolean;
}

export interface GoalStore {
  longGoal: LongGoal | null;
  lastUpdated: string;
}

export const GOAL_STORAGE_KEY = "sai_goals";

const emptyStore = (): GoalStore => ({
  longGoal: null,
  lastUpdated: new Date().toISOString(),
});

const localISO = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const todayISO = (): string => localISO(new Date());

const yesterdayISO = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localISO(d);
};

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function loadGoals(): GoalStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(GOAL_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as GoalStore;
    if (!parsed || typeof parsed !== "object") return emptyStore();
    return {
      longGoal: parsed.longGoal ?? null,
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    };
  } catch {
    return emptyStore();
  }
}

export function saveGoals(store: GoalStore): void {
  if (typeof window === "undefined") return;
  try {
    const next: GoalStore = { ...store, lastUpdated: new Date().toISOString() };
    window.localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota / access errors
  }
}

function forEachMini(
  store: GoalStore,
  fn: (mini: MiniMicroGoal) => void,
): void {
  const long = store.longGoal;
  if (!long) return;
  for (const med of long.mediumGoals) {
    for (const micro of med.microGoals) {
      for (const mini of micro.miniGoals) fn(mini);
    }
  }
}

export function getTodaysMiniGoals(store: GoalStore): MiniMicroGoal[] {
  const today = todayISO();
  const out: MiniMicroGoal[] = [];
  forEachMini(store, (m) => {
    if (m.scheduledDate === today) out.push(m);
  });
  return out;
}

/**
 * Reschedules any mini-micro goals from yesterday that are still "active"
 * to today, marking them "rolled". No failure penalty applied.
 */
export function rollUncompletedGoals(store: GoalStore): GoalStore {
  if (!store.longGoal) return store;
  const yesterday = yesterdayISO();
  const today = todayISO();
  let changed = false;

  const nextLong: LongGoal = {
    ...store.longGoal,
    mediumGoals: store.longGoal.mediumGoals.map((med) => ({
      ...med,
      microGoals: med.microGoals.map((micro) => ({
        ...micro,
        miniGoals: micro.miniGoals.map((mini) => {
          if (mini.status !== "completed" && mini.scheduledDate && mini.scheduledDate < today) {
            changed = true;
            return { ...mini, status: "rolled", scheduledDate: today };
          }
          return mini;
        }),
      })),
    })),
  };

  if (!changed) return store;
  return { ...store, longGoal: nextLong, lastUpdated: new Date().toISOString() };
}

/** Moves one chosen unfinished action without recording failure or a penalty. */
export function rollMiniGoalToDate(store: GoalStore, id: string, scheduledDate: string): GoalStore {
  if (!store.longGoal || !/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate)) return store;
  let changed = false;
  const nextLong: LongGoal = {
    ...store.longGoal,
    mediumGoals: store.longGoal.mediumGoals.map((medium) => ({
      ...medium,
      microGoals: medium.microGoals.map((micro) => ({
        ...micro,
        miniGoals: micro.miniGoals.map((mini) => {
          if (mini.id !== id || mini.status === "completed") return mini;
          changed = true;
          return { ...mini, status: "rolled" as const, scheduledDate };
        }),
      })),
    })),
  };
  return changed ? { ...store, longGoal: nextLong, lastUpdated: new Date().toISOString() } : store;
}

/** Dependencies describe separate actions, not the structural parent containers. */
export function getActionBlockers(store: GoalStore, action: MiniMicroGoal): string[] {
  const all: MiniMicroGoal[] = [];
  forEachMini(store, m => all.push(m));
  return (action.guidance?.prerequisites ?? []).filter(id => id === action.id || !all.some(m => m.id === id && m.status === "completed"));
}

export function approvePlannedAction(store: GoalStore, input: {
  mediumText: string; microText: string; text: string; scheduledDate: string;
  prerequisites: string[]; alternative: string;
}): GoalStore {
  if (!store.longGoal || !input.mediumText.trim() || !input.microText.trim() || !input.text.trim()) return store;
  const all: MiniMicroGoal[] = []; forEachMini(store, m => all.push(m));
  if (input.prerequisites.some(id => !all.some(m => m.id === id && m.status === "completed"))) return store;
  const medium = store.longGoal.mediumGoals.find(m => !m.text || m.text === input.mediumText.trim());
  const micro = medium?.microGoals.find(m => !m.text || m.text === input.microText.trim());
  const slot = micro?.miniGoals.find(m => !m.text);
  if (!medium || !micro || !slot) return store;
  const guidance = {approved:true,prerequisites:[],accessibleAlternatives:[],missingInformation:[]};
  return { ...store, longGoal: {...store.longGoal, mediumGoals: store.longGoal.mediumGoals.map(m => m.id !== medium.id ? m : {
    ...m,text:input.mediumText.trim(),guidance, microGoals:m.microGoals.map(c => c.id !== micro.id ? c : {
      ...c,text:input.microText.trim(),guidance, miniGoals:c.miniGoals.map(a => a.id !== slot.id ? a : {
        ...a,text:input.text.trim(),scheduledDate:input.scheduledDate,status:"active" as const,
        guidance:{...guidance,prerequisites:input.prerequisites,accessibleAlternatives:input.alternative.trim() ? [input.alternative.trim()] : []}
      })
    })
  })}};
}
