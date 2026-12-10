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

## Chrome accessibility pass

- [ ] Fix focus management, SOS placement, page titles, labels, and loading announcements on Home, Bedroom, and Chat.
- [ ] Enforce readable contrast, minimum text sizes and touch targets, including shared controls and the tour.
- [ ] Verify keyboard traversal, modal focus return, shortcuts, and real goal/chat flows in Chrome at phone and desktop widths.

## Prototype repair and integration audit

- [ ] Verify and repair onboarding Continue/Next, navigation, buttons, microphone, and accessible feedback without regressions.
- [ ] Audit configured versus missing backend and voice credentials and exercise the real voice paths.
- [ ] Keep PAI/AEZUIR Companion separate; add only safe local consent-first pairing/revocation controls that do not claim a live connection.
- [ ] Run available behavior tests and automatic preview checks; report exact files, verification, blockers, and leave unpublished.
