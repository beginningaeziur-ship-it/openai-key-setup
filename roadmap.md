# Task roadmap

- [x] Add standalone vent/crisis intent and mode-transition logic without modifying existing screens.
- [x] Add volatile conversation hook with validation-only vent replies and exactly two crisis choices including tel:988.
- [x] Run conversation behavior tests and verify the hook without wiring it into the app (24 tests passed; live React hook checked).

## Bedroom daily grounding

- [ ] Build Bedroom using existing goals with completion, first-goal entry, focus, and daily grounding.
- [ ] Route home’s existing Bedroom link to the new page and preserve safety controls.
- [ ] Verify goal completion and persistence, voice commands, and accessibility at phone and desktop widths.