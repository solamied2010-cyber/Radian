# Project memory

## Product intent & audience

- **Radian**: math practice web app spanning arithmetic to calculus.
- Audience spans 1st graders (basic addition) through Grades 11–12 (calculus); topic grid uses grade-level labels (Arithmetic "Grades 1–5" up to Calculus "Grades 11–12").
- Creator persona: built by an 11th-grade student; goal is making math accessible, engaging, and exploratory — curiosity over repetitive drills.

## Brand personality & voice

- Welcoming, encouraging, non-punitive.
- Wrong answers get "Not quite—try again!" — no instant spoilers; solution only on explicit "Show Answer".
- Slogan: "Math practice, arithmetic to calculus".

## Visual design & UX direction

- Homepage-first flow: logo, slogan, "Start Learning" button, 6-card topic grid; "Our Mission & Story" card.
- Persistent header with clickable Radian logo and Home button for returning to homepage.
- "Did You Know?" mini-lesson cards on topic/sub-skill selection: math history fact + short explanation, "Start Practicing" button, "Skip" button top-right.
- Count-up stopwatch (00:00) in problem header: resets each question, pauses when solved, eye icon toggles visibility.
- Avoid: instantly revealing correct answers or highlighting the right choice after a wrong guess.

## Decisions, constraints & rationale

- Arithmetic split into progressive sub-topics (Addition, Subtraction, Multiplication, Division, Fractions) so young students see age-appropriate problems.
- Calculus integrals split into Indefinite (+C) and Definite ([a, b]) sub-topics.
- Geometry problems and diagrams use real units (cm, m, cm², cm³, °).
- `generateProblem` refactored across all topics/difficulties to randomly pull from diverse problem types. Hard Derivatives include trig (sin, cos, tan), chain, product, quotient rules; Easy Integrals mix constants, powers, basic trig.
- Watch out for: TypeScript can't infer inline diagram object types in some generators — use explicit return types; missing icon imports have broken the build before.
- Build verified via full typecheck + production build.

## Open questions & assumptions

- Retry/timer flows verified only by typecheck and build, not by live click-through testing — needs a manual preview check.
- Assumed all requested features are now fully working; no user feedback received yet on the new UX.