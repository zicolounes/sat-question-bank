# Question image audit, 2026-12-18

All 463 questions in Firestore were checked.

- A question "has an image" when `image_url` points at a real file, or `public/question-images/{id}.png|jpg|jpeg` exists and is not a blank placeholder.
- Every question mentioning a graph, table, figure, diagram, plot, "shown", "above" or "below" was read by hand.

## Summary

| | Count |
|---|---|
| Questions | 463 |
| With a real image | 69 |
| Picture answer choices (A–D images) | 2 (#245, #278), all four files present for both |
| Mention a visual but are fine without one (data typed in the text, or the word used normally) | 124 |
| **Need an image and don't have a real one** | **10** |

## The 10 that need an image

These are listed in `NEEDS_IMAGE` in `src/lib/firebase.js`. Students never get them. Admins see them in Browse with a "Needs image" badge.

| ID | What's needed | Current state |
|---|---|---|
| 4 | Graph of the quadratic and linear equations | No image, and the text gives no equations |
| 192 | Graph of the star-cluster line | `192.png` is a blank placeholder |
| 199 | The three points in the xy-plane | `199.png` is a blank placeholder (was already hidden) |
| 202 | Circle A | `202.png` is a blank placeholder |
| 209 | The shaded region | `image_url` → `209.png`, file missing |
| 210 | Graph of the star-cluster line | `image_url` → `210.png`, file missing |
| 211 | Graph of the system of linear equations | `image_url` → `211.png`, file missing |
| 214 | Graph of the rectangle-perimeter line | `image_url` → `214.png`, file missing |
| 215 | The shaded region | `image_url` → `215.png`, file missing |
| 278 | Graph of the first experiment (the stem graph) | Choice graphs `278A–D.png` exist; `278.png` missing |

**To fix one:** add the picture as `public/question-images/{id}.png`, then delete its line from `NEEDS_IMAGE` and deploy.

## Other things noticed (not image problems)

- Duplicates: #192 and #210 are the same question; #127 and #189 are the same; #18 and #126 are near-duplicates.
- Garbled text:
  - #18 reads `(x3)^2 + (y5)^2 = 9`; the minus signs are missing.
  - #126 reads `(x - 3) + (y - 5) = 9`; the squares are missing.
  - #8 reads `(2x 3)`; an operator is missing.
