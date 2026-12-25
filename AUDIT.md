# UI audit: SAT Summit

Taken 2026-12-25 on branch `ui-redesign`, before any UI change.

**How it was done.** The app ran against local Firebase emulators, with the real 463-question bank and made-up students. No real accounts were touched. 33 screens were captured at 375, 768, 1280 and 1440 px (31 of them at all 4 widths, the 2 dialogs at 375 and 1280), and one full 98-question test was taken end to end. Colors, type and spacing below were read from the rendered pages, not guessed from the code. Screenshots are in `redesign-screens/before/`. That folder is gitignored because the shots show College Board questions.

**Not covered:** `/font-lab` (an internal tool), 200% zoom, a screen-reader pass, and Lighthouse on logged-in pages. The Impeccable critique and audit were scored by one reviewer in one pass.

## 1. What this is

1. **What:** SAT Summit, a digital SAT practice app by Lounes Learning. Profile B in the brief.
2. **Who:** students preparing for the digital SAT, mostly on laptops, plus one instructor account.
3. **Key pages:** Home says what to do next. Practice drills a skill. Full test copies test day. Progress and Review show what to fix.
4. **Action that matters most:** start practicing the right thing, either a full test or a set on the weakest skill.
5. **Gap against the brief:** there is no public landing page. A logged-out visitor sees only a login form.

No Figma links or frames exist in the repo.

## 2. Top 10 problems

Ranked by harm to the main job. "Logic" means the fix goes beyond styling and needs approval.

| # | Problem | Evidence | Kind |
|---|---|---|---|
| 1 | **Results show scores the student never earned.** A Math-only test reports "Reading & Writing 460–540, 0 / 54 correct" and adds it to the total. | Reproduced. `FullTestPage.js:644-694`, `testScoring.js` (`scorePracticeTest`) | Display fix, small logic |
| 2 | **Typed math answers get lost.** Type an answer and press Next without "Submit Answer": it is discarded. Change 5 to 6 after submitting: 5 is still what gets scored. | Reproduced. `FullTestPage.js:360` | Logic |
| 3 | **The test screen doesn't look or work like Bluebook.** Passage and question are stacked, not side by side. There are three ways out (Leave test, Exit test, Log out) and two lock notices. The navigator squares overlap by 6px and spill 12px past their grid at 1280. | `FullTestPage.js:136-150, 414-426`, `AppShell.js:134-194` | Visual |
| 4 | **Home opens on a slogan, not on the student.** "Today's SAT Practice" fills the whole first screen. The weakest skill, score and streak all sit below it, and "Top pick for today" is about 850px down. | `HomeSections.js:200-240`, `DashboardPage.js:101` | Visual |
| 5 | **Full tests don't feed the rest of the app.** Answers from a full test never reach Progress or Review mistakes, and scores live only in that browser. The results list also leaves out skipped questions: 37 wrong, 27 shown. | `appendResponseLog` is called only in `PracticePage.js:674`; `testScoring.js` (`getMissedQuestions`) | Logic |
| 6 | **Refreshing a test result gives a blank white page** in the production build. Asset paths are relative, so any address with two parts fails (`/tests/:id`, `/edit/:id`). | Reproduced on a local production build. `package.json` `"homepage": "."` | One-line config |
| 7 | **The logged-out page sells nothing.** "SAT practice, all in one place." could be any competitor. There is no screenshot, no explanation of adaptive modules, and the old "LL" tile replaces the SAT Summit logo. The tile is teal on teal, so it disappears. | `AuthGate.js:116-151` | Visual, copy |
| 8 | **After a test or set, the next step is unclear.** Test results run 10,666px with no "practice this next". Set results say "Strongest this round: Craft and Structure (0%)". | `FullTestPage.js:630-797`, `PracticePage.js:914-919` | Visual, copy |
| 9 | **Text is too small and there is no type scale.** 48 font sizes are in use, down to 10.6px. 60 lines of code set text below 12px. | Section 4 | Visual |
| 10 | **Everything has the same weight.** 77 cards share one pale border, at 1.36:1 against white. Every section has the same padding, and every heading has the same three-dash mark. | `Card.js`, `HomeSections.js:38-80`, `PageBand.js:26-34` | Visual |

## 3. Color

### Palette
40 different hex values appear in `src`, plus Tailwind's emerald, amber, red, green, sky and violet scales.

| Role today | Value |
|---|---|
| Brand teal | `#095256`, hover `#0B676C` |
| Lounes blue / green | `#86B0FA` / `#86C28A` |
| Ink / muted ink | `#0A1633` / `#46557A` |
| Page / tint | `#FFFFFF`, `#F5F8FF`, `#F7F9FD`, `#EAF0FE` (blue-tinted, not teal) |
| Border | `#D3DDF7`, `#AFC0EE` |
| Leftover royal blue | `#2557FC`, `#0337E1`, `#6186FD`, still used in accuracy bars, shadows and the text caret |
| Leftover purple | `#4B3F8F` (Reading and Writing on Progress), `#4F46E5` (default avatar) |
| "Correct" green | three versions: jade `#0D6B56`, emerald, Tailwind green |

One name can mean many things: `accent`, `brand` and `lagoon` are all the same teal. `honey` is a blue. `tone="navy"` and `tone="dark"` both render white or near-white.

### Text that fails (under 4.5:1, or 3:1 when large)
| Ratio | Pair | Where |
|---|---|---|
| 1.92 | `#B5BBCA` on white | separator dots, practice session (decorative) |
| 2.28 | `#9DA7BC` on `#F5F8FF` | separators, admin Browse (decorative) |
| 2.33 | `#A2AABC` on white | separator dots, admin Browse (decorative) |
| 2.85 | `#9099AF` on white | "Skill" label when disabled, admin Browse |
| 3.50 | `#84A9AB` on teal | stat labels, login, 10.6px. `AuthGate.js:136-148` |
| 3.54 | `#7E88A2` on white | every input placeholder. `Field.js:25` |
| 3.73 | `#606B83` on `#CBD8F6` | "Score", set results, 10.6px. `PracticePage.js:906` |
| 4.08 / 4.10 / 4.18 | amber, red and green counts on tints | difficulty chips. `PracticeSetBuilder.js` |
| 4.32 | `#9DBABB` on teal | "by Lounes Learning", login |

### Text that passes
| Ratio | Pair |
|---|---|
| 17.87 | ink on white |
| 16.80 | ink on `#F5F8FF` |
| 8.93 | teal on white, and white on teal |
| 7.37 | muted ink on white |
| 6.95 | muted ink on `#F5F8FF` |
| 8.17 / 8.59 | ink on Lounes blue / green |
| 4.94 | "pop" blue `#5270A9` on white |
| 4.55 | "pop" blue on its own tint |
| 4.79 / 5.91 | "Correct answer" / "Your answer" labels |

### Buttons, borders and data marks that fail (under 3:1)
| Ratio | What |
|---|---|
| 1.36 | borders on inputs, answer choices and secondary buttons |
| 1.40 | nav hover underline |
| 1.46 | the Medium bar on its track |
| 1.81 | unselected radio ring |
| 1.98 / 1.90 | blue and green progress fills on their tracks |

Focus: links and buttons get a strong ring (17.87:1). Inputs use a 40% teal ring, which is weaker.

## 4. Type, spacing and shape

- **Families:** DM Serif Display (headings) and Crimson Pro (everything else, labels, buttons and numbers included). Manrope, Mona Sans and Brygada 1918 are also imported but not used (`index.js:3-6`).
- **Sizes:** 48 in use, from 10.6px to 94.3px. Many are odd values such as 10.63, 11.69, 13.81 and 18.06px. The root also scales to 106.25% on desktop (`index.css:60`), which turns every 4px step into 4.25px.
- **Weights:** 400, 500, 600, 700 and 800. Headings ask for bold, but DM Serif Display has only one weight.
- **Line-heights:** with family, size and weight, 164 distinct text styles.
- **Numerals:** tabular figures are switched off site-wide with `!important` (`index.css:295-298`) to fix a font that is no longer used. The test timer and score columns shift as digits change.
- **Spacing:** 33 values, including 2.1, 6.4, 8.5, 12.75, 21.25 and 29.75px.
- **Radii:** 9 (2, 4, 6, 8, 10, 12, 16px, full, and chart bars). Test choices are 4px next to 10px buttons inside 12px cards.
- **Shadows:** 6 rendered, mostly focus rings. Depth comes only from pale borders.
- **Borders:** 31 color and width combinations.

## 5. Components

| Component | Variants | Notes |
|---|---|---|
| Button | 11 or more | `Button.js` has 4 styles in 3 sizes. `BTN_PRIMARY`, `BTN_SECONDARY`, the header Practice tab, ghost buttons, Report, Flag and several hand-built links are separate. No loading state. |
| Input | 4 | `Input`, the test answer box, the report textarea and the profile select each have their own style. |
| Card | 77 uses | One style, often with bordered boxes inside. |
| Chips, badges | 7 | Difficulty, tier, MCQ/FRQ, status, title, XP, "Best next step". |
| Progress bar | 6 | `DashProgressBar` plus 5 hand-built ones. |
| Page heading | 4 | `PageIntro`, `SectionHeading`, `SectionHeader` and copied markup. |
| Dialog | 2, plus browser popups | Neither traps focus, closes with Esc or moves focus in. Submit module, End session, Delete and profile errors use `window.confirm` or `window.alert`. |
| Loading | spinner nearly everywhere | Skeletons only on the resume card and daily goal. |
| Nav | header and phone bar | The phone bar has 6 text-only items. |
| Footer | 1 | Two lines of text, no links. Hidden below 1024px. |

Unused files: `BentoStatCard`, `RecentActivityCard`, `StreakCard`, `TopicStrengthCard`, `StatCard`, `mockStudentDashboard`, `App.css`.

## 6. Pages, section by section

**Logged out (`/`).** Teal panel with one headline, one sentence and three stats. Form on the right.
- Dead space: most of the 760px-wide panel is empty.
- "463+" isn't true for students, who see 461.

**Verify email.** Heading, one card, two buttons.
- Students are told to "Customize the message in Firebase Console" (`VerifyEmailPage.js:78`).
- The full nav shows, but every student page sends them back here.

**Home.** 4,380px at 1280. Hero, resume and scores, today, practice tests, question bank, progress, challenges.
- The hero fills the screen with 5 competing links.
- "Start a practice test" appears twice. Links to past results appear 4 times.
- The practice tests, question bank and progress sections mostly repeat the nav.
- For a new student it shows a column of zeros and two "Start practicing" cards.

**Practice setup.** Four steps on the left, summary on the right. The strongest layout in the app.
- Step 2 is an empty step until a section is picked.

**Practice question.** Session bar, tag row, question left, choices right.
- "Elim" appears only on hover, so touch users can't find it, and it is under 24px.
- "MCQ" and "FRQ" are staff terms.

**Set results.** Three stat boxes, follow-ups, breakdown.
- Color fills the score box, not the next action.

**Full test intro.** A 768px column on a 1440px screen. Boxes inside a card.

**Full test.** See problem 3.
- It also shows the domain and skill during the test, and labels Module 2 "(Easier)" or "(Harder)". The real test shows neither.

**Test results.** Score, modules, domains, difficulty, then every missed question.
- Four plain tables in a row.
- Poems and passages lose their line breaks (`FullTestPage.js:761`).
- Missed questions show only the letter ("B"), not the answer text.

**Past tests.** One narrow card on a wide empty page when there is one test. The score wraps onto two lines at 1280.

**Review mistakes.** 11,231px with 30 items.
- 31 filled primary buttons.
- Home says "84 mistakes to review" and this page says "30 mistakes in window".

**Progress.** Five stats, daily chart, two breakdowns, a skill table.
- The weakest skill is never named, and no row leads to practice.
- The table sorts by number of questions, not by weakness.

**Leaderboard.** Rank card, top three, table. Works. The podium takes a full teal band.

**Profile.** Header, 13 near-identical badge tiles, edit form.

**Admin (home, students, browse, add, edit, reports).** Works.
- Browse renders all 463 questions at once, 89,876px tall.

## 7. Headlines and buttons, quoted

**H1:** "SAT practice, all in one place." · "Verify your email" · "Today's SAT Practice" · "Build your set" · "Session complete" · "Full-Length SAT Practice" · "Full practice test" (results) · "Past practice tests" · "Full-length SAT practice" (one result) · "What to fix next" · "Progress" · "Leaderboard" · the student's name · admin: "Class activity", "Question bank", "Add question", "Edit question #1", "Question reports". The test, break and practice question screens have no H1.

**H2 and H3:** "Welcome back" · "Create your account" · "Pick up where you left off" · "Your first practice set" · "Recent scores" · "Today" · "Daily goal" · "Today's mix" · "Top pick for today" · "Also recommended" · "Build your baseline" · "Practice tests" · "Full practice test" · "Past results" · "Question bank" · "Accuracy by skill" · "Challenges" · "Pick a section" · "Choose topics" · "Set the difficulty" · "How many questions?" · "Suggested follow-ups" · "Breakdown" · "Test Structure" · "Total Time" · "Adaptive Testing" · "Take a 10-Minute Break" · "Leave this test?" · "Module Breakdown" · "By Domain" · "By Difficulty" · "Missed Questions" · "Review mistakes" · "Questions per day" · "By section" · "By skill, last 30 days" · "Top three" · "Everyone else" · "Badges" · "Edit profile" · "Report this question"

**Buttons:** "Continue with Google" · "Log in" · "Sign up" · "Create account" · "Resend email" · "I verified my email" · "Practice →" · "Start a practice test →" · "Practice questions" · "Review mistakes" · "Past results" · "Your progress" · "View past tests →" · "All results" · "Start this set →" · "Start →" · "See past results →" · "Open the question bank →" · "Start a hard set →" · "Start a visual set →" · "Open review →" · "See your progress →" · "Open leaderboard →" · "Start practicing →" · "Reset choices" · "Report question" · "Elim" · "End session" · "Next question →" · "Finish" · "Check answer" · "Retry misses" · "Practice this domain" · "New session" · "Full test (RW + Math) →" · "Reading & Writing only →" · "Math only →" · "Leave test…" · "Exit test…" · "Report" · "☆ Flag" · "← Previous" · "Next →" · "Submit Answer" · "Submit Module" · "Continue to Math →" · "Keep testing" · "Back to Dashboard" · "Take Another Test" · "Take a full practice test →" · "Start review · 10 questions" · "Go to question" · "Similar practice ›" · "See the leaderboard →" · "Save" · "Log out"

**Copy problems**
- "Reading & Writing", "Reading and Writing", "English" and "RW" all name the same section.
- Title Case and sentence case are mixed.
- Staff language reaches students: "Your instructor can review in the dev console" (`QuestionReportModal.js:76`), "set a password in Firebase Authentication" (`AuthGate.js:56`), "Opens configure with this domain selected" (`PracticePage.js:961`), "Selecting modules · setting timers · loading the interface" (`FullTestPage.js:1123`).
- The Home subtitle rotates through 22 filler lines, such as "You can do another set or pick this up later." (`useStudentDashboardStats.js:45-72`).

## 8. AI-slop checklist

| Item | Result | Where |
|---|---|---|
| Purple, blue or indigo gradients | Clear | |
| Gradient text, glows, neon | Clear | |
| Default brand font, thin headlines | Clear | |
| Random italic words | **Found** | "Practice" in the hero, `HomeSections.js:51` |
| Mark, centered headline, subtitle, two buttons | **Found** | `HomeSections.js:200-240` |
| Three identical cards in a row | **Found** | `DashboardPage.js:198` |
| Cards inside cards | **Found** | `FullTestPage.js:180-196, 652-676`, `PastTestsPage.js:76`, `ReviewMistakesPage.js:209-228` |
| One radius and shadow on everything | **Partly** | one card style, 77 uses |
| Eyebrow above every heading | **Found** | the three-dash mark: `PageBand.js:40`, `HomeSections.js:60, 204`, `ChallengesSection.js`, and 9 pages |
| Decorative pills and numbering | **Found** | "Full length / Timed / Adaptive", `HomeSections.js:391`; "Best next step", `StudyCommandSections.js` |
| Emoji or sparkle icons | **Partly** | text symbols ★ ☆ ✓ › as icons, `FullTestPage.js:330`, `PracticeSetBuilder.js:77`, `ProfilePage.js:285` |
| Arrows on every button | **Found** | about 20 places, including `HomeSections.js:122`, `AppShell.js:80`, `FullTestPage.js:237-255` |
| Glassmorphism | **Partly** | blurred header, `index.css:177` |
| Fade-in on scroll | Clear | but every page fades and slides in on load, `PageTransition.js:8` |
| Bouncing, blinking dots | Clear | |
| 3D, floating shapes, stock photos | Clear | |
| Decorative background | **Found** | dashed grid on 5 page headers and Home, `PageBand.js:73`, `HomeSections.js:90` |
| Round or unsourced stats | **Found** | "463+", `AuthGate.js:139` |
| Vague testimonials | Clear | none exist |
| Copy any competitor could use | **Found** | "SAT practice, all in one place." `AuthGate.js:127`; "Built for focused SAT practice" `AppShell.js:288` |
| Light gray text, weak contrast in dark areas | **Found** | section 3 |
| Everything centered | **Partly** | Home hero, test score cards |
| Uniform section padding | **Found** | `py-8 sm:py-10` everywhere, `HomeSections.js:84`, `PageBand.js:86` |
| Missing states | **Found** | no loading buttons, few skeletons, hover-only controls |

## 9. Impeccable critique: 20/40

| Heuristic | /4 | Main reason |
|---|---|---|
| System status | 3 | Timer and progress are clear. |
| Matches the real world | 2 | Staff terms reach students. |
| User control | 2 | Dialogs ignore Esc. Typed answers can't be changed. |
| Consistency | 1 | Four names for one section, 11 button styles. |
| Error prevention | 2 | Typed answers vanish without warning. |
| Recognition over recall | 3 | Clear nav and labels. |
| Efficiency | 2 | No direct path from weak skill to practice on Progress. |
| Focused design | 2 | Repeated links and equal-weight cards. |
| Error recovery | 2 | Raw Firebase messages shown. |
| Help | 1 | Adaptive scoring is barely explained. |

**Cognitive load:** high on Home (4 of 8 checks fail: focus, hierarchy, minimal choices, progressive disclosure). Low in practice setup.

**What works, and should stay:** practice setup with live match counts, instant feedback with explanations, difficulty always written as a word, the resume card, and the teal itself.

## 10. Impeccable audit: 9/20

| Area | /4 | Main reason |
|---|---|---|
| Accessibility | 2 | Dialogs, contrast, no skip link, unnamed progress bars. |
| Performance | 2 | 300 kB of JavaScript in one bundle. |
| Theming | 1 | Three names for teal, leftover blues, 40 hex values. |
| Responsive | 3 | No sideways scrolling at any width. |
| Integrity | 1 | Repeated decoration, duplicated components, wrong scores. |

**Automated checks**
- axe found problems on 16 of the 33 captured screens: unnamed progress bars (Home, Progress, Profile, Students), contrast (login, sign-up, practice setup, set results, Browse), missing H1 (test, break, practice question), skipped heading level (practice setup), and the "Elim" target size.
- axe can't see the dialog problems. Those came from keyboard testing.
- No `prefers-reduced-motion` handling anywhere in the live code.
- Every page shares one title, "SAT Summit".
- Impeccable detector, source: 1 finding (thick border on the milestone card).
- Impeccable detector, running login page: 5 findings and 3 advisories, all small or low-contrast text.
- Lighthouse mobile, login page, local production build: performance 73, accessibility 100, best practices 100, SEO 100. First paint 4.3s, largest paint 4.6s, layout shift 0. About 238 KiB of the JavaScript is unused on that page.
- Build passes.
- The one existing test fails before this work starts: Jest can't resolve `react-router-dom` v7.

## 11. Decisions needed

The brief says to ask before changing test behavior.

1. **Fix the logic bugs?** Problems 1, 2, 5 and 6. Items 1, 2 and 6 are small. Item 5 (sending full-test answers to Progress and Review) also changes streaks and daily goals, so it is a product choice.
2. **Add Bluebook tools that don't exist yet?** Hide the timer, cross out answers in full tests, a review page before submitting, calculator and reference sheet. Without approval the test screen is only restyled.
3. **Build a public landing page?** The brief describes one and the app has none.

## 12. Notes

- `src/components/Breadcrumbs.js`, `src/pages/NotFoundPage.js`, `public/Wordmark, teal@1x.png` and `.claude/` were already untracked when this started. They were left alone.
- `PRODUCT.md` gives the product name as "Lounes Learning". The app and the brief say "SAT Summit". The redesign uses SAT Summit by Lounes Learning.

## 13. Crashes found during the build (December 25, 2026)

**Fixed: blank page in current Chrome.** `window.scrollTo` now returns a promise (seen in Chrome 159). Two effects returned that value, so React tried to run it as a cleanup and the page went blank. The test setup now copies Chrome's behavior, which made 3 tests fail before the fix.

**Fixed: test restarting in a loop.** Hiding the site header during a test swapped the whole layout, which restarted the test and brought the header back, endlessly. The page now keeps one layout. Covered by `src/components/__tests__/appShellLock.test.js`.

Both came from the redesign and never reached the live site.

**Not explained: automated Chrome crashing.** Before and just after those fixes, headless Chrome's page process crashed several times, on Home and Profile as well as the test screen. What is known:
- It happened while the screenshot script waited up to 30 seconds for the network to go quiet. Firestore keeps a connection open, so that never happens.
- With that wait removed, it has not happened again.
- Six pages left open for 40 seconds, on the old and new builds, stayed at 3 to 15 MB of memory with no crash.

The cause isn't proven. If a student reports "Aw, Snap!" in Chrome, start here.

## 14. Firestore and hosting use (December 25, 2026)

Measured against the local emulator with a 463-question bank. Limits on the free Spark plan: 50,000 reads and 20,000 writes a day, and 360 MB a day of hosting transfer.

| Step | Reads before | Reads now | Writes now | MB before | MB now |
|---|---|---|---|---|---|
| Landing page, first visit | 0 | 0 | 0 | 0.36 | 0.37 |
| First login on a device, new student | 469 | 469 | 4 | 0.04 | 0.04 |
| 10-question set | 503 | 46 | 42 | 0.25 | 0.06 |
| Reopen Home | 479 | 6 | 1 | 0.002 | 0.002 |
| Full test, 98 questions | 469 | 6 | 99 | 2.10 | 0.46 |
| Student with about 500 recent answers, reopen Home | 1,517 | 6 | 1 | 0.002 | 0.002 |

"Now" assumes the question bank is already saved on the device. It is read again once a day, for 463 reads. MB depends on which questions have pictures.

What a student costs on a day with two Home visits and one 10-question set: about 520 reads, 45 writes and at most 0.5 MB. That supports roughly 95 students a day. Before, the same day cost about 1,460 reads, or 34 students. Reads are the limit; writes allow about 440 and transfer about 700. With a full test added, writes rise to about 145, which allows about 135 students, so reads still run out first.

**Next step if usage grows:** keep the bank for a week instead of a day, which brings the average to about 125 reads and 400 students. The cost is that edits to a question take up to a week to reach students who already have it.

## 15. Final checks (December 25, 2026)

| Check | Result |
|---|---|
| Tests, lint, production build | 38 of 38 pass, clean, compiles |
| Google sign-in age check | New account from log in is removed; unticked is blocked; ticked works; returning student works |
| Lighthouse, mobile, logged-out page | Performance 87 (was 73, target 90), accessibility 100, best practices 100, SEO 100, layout shift 0, largest paint 3.2s |
| 200% zoom | No sideways scrolling on 13 pages |
| Keyboard | Visible focus on the first 45 stops of 10 pages, none hidden, skip link first |
| Internal links | 47 checked, none dead, no console errors |
| axe | Two errors on the question bank page, one cause, fixed |
| Impeccable detector | Advisory notes only, all in archived files and the untracked `Breadcrumbs.js` |
| Web interface guidelines | Pattern search only; nothing broken |
