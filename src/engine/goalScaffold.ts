import { createId, type LongGoal } from "./goalEngine";
import type { TimelineMonths } from "./orientation";

/**
 * Flexible 1 → 16 → 32 → 64 planning scaffold.
 * Empty nodes request user input; no goal content, dependency completion, or
 * accessible alternative is invented. Actual daily actions are added separately.
 */
export function createFlexibleGoalScaffold(text: string, timelineMonths: TimelineMonths): LongGoal {
  const now = new Date().toISOString();
  return {
    id: createId(),
    text: text.trim(),
    status: "active",
    createdAt: now,
    timelineMonths,
    scaffoldApproved: true,
    mediumGoals: Array.from({ length: 16 }, (_, mediumIndex) => {
      const mediumId = createId();
      return {
        id: mediumId,
        text: "",
        status: "active" as const,
        guidance: {
          approved: false,
          prerequisites: [],
          accessibleAlternatives: [],
          missingInformation: [`What medium step ${mediumIndex + 1} should be, or whether this slot is needed.`],
        },
        microGoals: Array.from({ length: 2 }, () => {
          const microId = createId();
          return {
            id: microId,
            text: "",
            status: "active" as const,
            guidance: {
              approved: false,
              prerequisites: [],
              accessibleAlternatives: [],
              missingInformation: ["Choose a micro step with SAI; this slot may stay unused."],
            },
            miniGoals: Array.from({ length: 2 }, () => ({
              id: createId(),
              text: "",
              status: "active" as const,
              scheduledDate: "",
              guidance: {
                approved: false,
                prerequisites: [],
                accessibleAlternatives: [],
                missingInformation: ["Choose one small action, timing, access needs, and whether it is wanted."],
              },
            })),
          };
        }),
      };
    }),
  };
}

export function mergeFlexibleScaffold(existing: LongGoal | null, text: string, months: TimelineMonths): LongGoal {
  if (!existing) return createFlexibleGoalScaffold(text, months);
  const scaffold = createFlexibleGoalScaffold(text, months);
  return { ...existing, text: text.trim(), timelineMonths: months, scaffoldApproved: true,
    mediumGoals: Array.from({length: Math.max(16, existing.mediumGoals.length)}, (_,i) => {
      const medium = existing.mediumGoals[i] ?? scaffold.mediumGoals[i];
      return { ...medium, microGoals: Array.from({length: Math.max(2, medium.microGoals.length)}, (_,j) => {
        const micro = medium.microGoals[j] ?? scaffold.mediumGoals[Math.min(i,15)].microGoals[j];
        return {...micro, miniGoals: Array.from({length: Math.max(2, micro.miniGoals.length)}, (_,k) => micro.miniGoals[k] ?? scaffold.mediumGoals[Math.min(i,15)].microGoals[Math.min(j,1)].miniGoals[k])};
      })};
    }) };
}
