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
              prerequisites: [mediumId],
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
                prerequisites: [microId],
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
