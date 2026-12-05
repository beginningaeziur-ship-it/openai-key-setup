export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

export function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

export interface DailyPrompt {
  greeting: string;
  checkInQuestion: string;
  actionLabel: string;
}

export function getDailyPrompt(time: TimeOfDay): DailyPrompt {
  switch (time) {
    case "morning": return {
      greeting: "Morning. Let's start easy.",
      checkInQuestion: "How are you walking into today?",
      actionLabel: "See today's goals",
    };
    case "afternoon": return {
      greeting: "Afternoon check-in.",
      checkInQuestion: "How's today going so far?",
      actionLabel: "Check your progress",
    };
    case "evening": return {
      greeting: "You made it through today.",
      checkInQuestion: "What's one thing that happened today?",
      actionLabel: "Close out the day",
    };
    case "night": return {
      greeting: "Still here. That's enough.",
      checkInQuestion: "Are you okay right now?",
      actionLabel: "Talk to SAI",
    };
  }
}

export function getDailyActionRoute(time: TimeOfDay): "/bedroom" | "/chat" {
  return time === "morning" || time === "afternoon" ? "/bedroom" : "/chat";
}