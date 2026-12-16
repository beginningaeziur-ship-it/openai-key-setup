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

## Consent-first intake and ten-day orientation

- [ ] Replace the post-PIN/post-tour intake checklist with four optional broad domains, optional examples, two trusted names, one tentative goal, timeline, and local check-in choices.
- [ ] Add a ten-day branching orientation with three daily check-ins, one small goal question, compassionate rollover, and approved goal-fracturing scaffold.
- [ ] Add modular circumstance/advocacy knowledge and one Support Resource Room with a universal directory plus personalized goal-path map.
- [ ] Minimize stored sensitive disclosures, preserve crisis safeguards and professional separation, and add targeted behavior tests.

## Walter's December 15 behavior fixes (Faith's decisions take precedence)

- [ ] Make microphone and speech state truthful, recoverable, remembered, and voice-controllable; prevent repeated live-voice prompts.
- [ ] Preserve and use the saved SOS contact, pin SOS everywhere, and support spoken SOS, 988, 911, and End commands.
- [ ] Add persistent light/medium/hard/DV safety levels, calm responses, stepped check-out, personal baselines, and follow-up.
- [ ] Add a consent-checked DV device-recorder preference without recording or storing audio; verify current state law and platform limits.
- [ ] Repair bedroom code confirmation, reset, error clearing, and protected local storage.
- [ ] Remove fake local resources, label samples, wire or honestly disable dead actions, and limit choices to three.
- [ ] Align privacy wording with actual retention and add a simple privacy page plus home/chat/tour care disclaimers.
- [ ] Repair tour Back/captions/safety-plan progression and teach added controls during orientation.
- [ ] Keep accessibility and text chat available from the first screen, with a quick End control and spoken end command.
- [ ] Ground crisis wording and levels in the cited 988, C-SSRS, AFSP, and Stanley-Brown principles without claiming clinical validation.
- [ ] Run focused safety/privacy regressions and browser checks; record any external-service, legal, native-recorder, and assistive-technology verification limits.

## WCAG 2.2 AA-oriented application upgrade

- [ ] Audit every route and shared control for semantics, names, landmarks, headings, skip links, keyboard/switch operation, focus, reflow, contrast, motion, timing, forms, status announcements, and text alternatives.
- [ ] Implement shared and route-level accessibility fixes, accessible persistent non-sensitive preferences, and equivalent text/voice workflows without changing privacy, roles, branding, or crisis behavior.
- [ ] Add automated axe and keyboard regression coverage where supported; run build/tests and document remaining manual NVDA, JAWS, VoiceOver, TalkBack, Braille, voice-control, AAC, switch, and head-tracking checks.
