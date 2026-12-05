# Task roadmap

- [x] Add standalone vent/crisis intent and mode-transition logic without modifying existing screens.
- [x] Add volatile conversation hook with validation-only vent replies and exactly two crisis choices including tel:988.
- [x] Run conversation behavior tests and verify the hook without wiring it into the app (24 tests passed; live React hook checked).

## Bedroom daily grounding

- [x] Build Bedroom using existing goals with completion, first-goal entry, focus, and daily grounding.
- [x] Route home’s existing Bedroom link to the new page and preserve safety controls.
- [x] Verify goal completion and persistence, voice commands, and accessibility at phone and desktop widths.

## Daily temporal cycle

- [x] Add local-time daily prompts and wire the home greeting, question, and action destination.
- [x] Roll yesterday's unfinished goals once on home mount and persist changes.
- [x] Verify time boundaries, action destinations, and persisted rollover through the home-to-Bedroom flow (38 tests passed; all four periods checked on phone/desktop).