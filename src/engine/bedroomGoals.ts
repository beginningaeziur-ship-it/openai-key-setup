const groundingPhrases = [
  "One thing at a time.",
  "You're still here. That matters.",
  "Small steps count.",
  "You can move at your own pace.",
  "Today can start with one small thing.",
  "You don't have to do everything today.",
  "There is room to begin again.",
];

export function getBedroomGrounding(date = new Date()): string {
  return groundingPhrases[date.getDay()];
}

export function getGoalNumber(command: string): number | null {
  const match = /^(?:complete|finish|mark)(?: goal)? (\d+|one|two|three|four|five|six|seven|eight|nine|ten)(?: done)?[.!]?$/i.exec(command.trim());
  if (!match) return null;
  const words = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const value = Number(match[1]) || words.indexOf(match[1].toLowerCase()) + 1;
  return value > 0 ? value : null;
}