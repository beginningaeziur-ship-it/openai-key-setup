/**
 * TEMPORARY debug button — cycles through NORMAL → REDUCED → SUPPORT → OFFLINE.
 * Remove once state transitions are wired to real signals.
 */
import { useAppState } from "./StateEngineContext";
import { Button } from "@/components/ui/button";

export function StateDebugCycler() {
  const { currentState, cycleState } = useAppState();
  return (
    <Button
      type="button"
      onClick={cycleState}
      aria-label={`Debug: cycle app state. Current state ${currentState}`}
      variant="outline"
      className="sai-accessible relative min-h-[48px] h-auto w-full whitespace-normal text-lg font-mono"
    >
      state: {currentState} (tap to cycle)
    </Button>
  );
}
