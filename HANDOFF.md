# Handoff

The redesign ("The climb") was merged into `main` on December 25, 2026. `DESIGN.md` has the design rules. `AUDIT.md` has the original problems, the final checks and the Firestore costs.

## Skipped, for later

- Mobile speed: Lighthouse 87, target 90.
- The full Impeccable audit and polish. Only its detector ran.
- A line-by-line review against the web interface guidelines. Only a search for common problems ran.
- Submitting every form, including add, edit and delete question.
- 200% zoom on the test screen and the instructor pages.
- Small polish: picture sizes set in advance, and the "R&W Century" badge name, which is saved in student profiles.
- The full final report: changes matched to the audit's top 10, every color ratio, and the list of logic changes.

## Known issues

- Full tests are saved only in the browser where they were taken. A student who switches devices loses the scores, though the answers still count in Progress and Review.
- Automated Chrome crashed a few times during the build and the cause isn't proven. See `AUDIT.md`, section 13.
- Question edits can take up to a day to reach students, because each device keeps the question bank for a day.

## Needs real content

- Student proof on the landing page. It is hidden by `SHOW_PROOF` in `src/pages/LandingPage.js`.

## Resume prompt

> Read HANDOFF.md, DESIGN.md and AUDIT.md. Work through the Skipped list in order on a new branch. Don't push or deploy until I say so.
