# SAT questions missing their image

Checked 2026-12-24 against all 463 questions in live Firestore.

A question counts as having an image if its `image_url` points at a real file, or if `public/question-images/{id}.png` (or .jpg/.jpeg) exists and is not a blank placeholder. Every question without an image whose text mentions a graph, table, figure, shaded region, points "shown", and so on was then read by hand. Only these **10** truly need a picture: they cannot be answered without it. All are Math. No English question needs an image.

**Update 2026-12-24:** 8 are fixed. Their graphs were cut from the College Board export pages and saved as `public/question-images/{id}.png`, and they are back in the student pool. **Still missing: #4 and #278.**

SSQB IDs come from the College Board question-bank pages in `import-export/`. #4 and #278 are not in those pages, so they have no ID here.

| App ID | SSQB ID | Picture needed | Export page | Status |
|---:|---|---|---|---|
| 4 | not found | Graph of the quadratic and the linear equation | n/a | **still missing** |
| 192 | `1a1a95de` | Graph of the star-cluster line (M-type vs K-type stars) | `questionbank-export-2026-5-14-042.png` | fixed |
| 199 | `eb70d2d0` | The three points in the xy-plane | `questionbank-export-2026-5-14-055.png` | fixed |
| 202 | `a38c0183` | Circle A on the xy-plane | `questionbank-export-2026-5-14-076.png` | fixed |
| 209 | `187f74bc` | Graph of the shaded region (y > -4) | `questionbank-export-2026-5-14-034.png` | fixed |
| 210 | `1a1a95de` | Graph of the star-cluster line (M-type vs K-type stars) | `questionbank-export-2026-5-14-042.png` | fixed |
| 211 | `b0fc3166` | Graph of the two lines in the system | `questionbank-export-2026-5-14-046.png` | fixed |
| 214 | `9b0a4eae` | Graph of the rectangle-perimeter line, with the point (8, 10) | `questionbank-export-2026-5-14-052.png` | fixed |
| 215 | `744ee7d7` | Graph of the shaded region (y >= 36) | `questionbank-export-2026-5-14-019.png` | fixed |
| 278 | not found | Graph of the first part of the experiment (the stem graph) | n/a | **still missing** |

---

## #4 · SSQB ID not found

**Advanced Math · Nonlinear equations in one variable and systems of equations in two variables · Medium**

**Picture needed:** Graph of the quadratic and the linear equation

**Current state:** No image, and the text does not give the equations, so it cannot be answered without the graph.

**Question:**

> A system of equations consists of a quadratic equation and a linear equation. The equations in this system are graphed in the xy-plane. How many solutions does this system have?

- **A.** 0
- **B.** 1
- **C.** 2
- **D.** 3

**Correct answer:** C

## #192 · SSQB 1a1a95de

**Algebra · Linear equations in two variables · Hard**

**Picture needed:** Graph of the star-cluster line (M-type vs K-type stars)

**Current state:** 192.png is a blank placeholder. Same question as #210.

**Question:**

> A certain open star cluster contains M-type stars and K-type stars. The estimated total mass of M-type and K-type stars in this open star cluster is 127,882 quettagrams. The graph shown models the possible combinations of the number of M-type stars, x, and K-type stars, y, that could be in this open star cluster if all the M-type stars have the same estimated mass and all the K-type stars have the same estimated mass. Based on the graph, which of the following is closest to the estimated mass, in quettagrams, of each M-type star in this cluster?

- **A.** 811
- **B.** 938
- **C.** 51,904
- **D.** 75,978

**Correct answer:** A

## #199 · SSQB eb70d2d0

**Geometry and Trigonometry · Area and volume · Hard**

**Picture needed:** The three points in the xy-plane

**Current state:** 199.png is a blank placeholder.

**Question:**

> What is the area, in square units, of the triangle formed by connecting the three points shown in the xy-plane?

**Correct answer:** 24.5

## #202 · SSQB a38c0183

**Geometry and Trigonometry · Circles · Hard**

**Picture needed:** Circle A on the xy-plane

**Current state:** 202.png is a blank placeholder.

**Question:**

> Circle A (shown) is defined by the equation (x + 2)^2 + y^2 = 9. Circle B (not shown) is
> 
> the result of shifting circle A down 6 units and increasing the radius so that the radius of circle B is 2 times the radius of circle A. Which equation defines circle B?

- **A.** (x + 2)^2 + (y + 6)^2 = (4)(9)
- **B.** 2(x + 2)^2 + 2(y + 6)^2 = 9
- **C.** (x + 2)^2 + (y - 6)^2 = (4)(9)
- **D.** 2(x + 2)^2 + 2(y - 6)^2 = 9

**Correct answer:** A

## #209 · SSQB 187f74bc

**Algebra · Linear inequalities in one or two variables · Hard**

**Picture needed:** Graph of the shaded region (y > -4)

**Current state:** image_url points to 209.png, which does not exist.

**Question:**

> The shaded region shown represents the solutions to the inequality ry < 60, where r is a constant. What is the value of r?

- **A.** 15
- **B.** 4
- **C.** -4
- **D.** -15

**Correct answer:** D

## #210 · SSQB 1a1a95de

**Algebra · Linear equations in two variables · Hard**

**Picture needed:** Graph of the star-cluster line (M-type vs K-type stars)

**Current state:** image_url points to 210.png, which does not exist. Same question as #192.

**Question:**

> A certain open star cluster contains M-type stars and K-type stars. The estimated total mass of M-type and K-type stars in this open star cluster is 127,882 quettagrams. The graph shown models the possible combinations of the number of M-type stars, x, and K-type stars, y, that could be in this open star cluster if all the M-type stars have the same estimated mass and all the K-type stars have the same estimated mass. Based on the graph, which of the following is closest to the estimated mass, in quettagrams, of each M-type star in this cluster?

- **A.** 811
- **B.** 938
- **C.** 51,904
- **D.** 75,978

**Correct answer:** A

## #211 · SSQB b0fc3166

**Algebra · Systems of two linear equations in two variables · Easy**

**Picture needed:** Graph of the two lines in the system

**Current state:** image_url points to 211.png, which does not exist.

**Question:**

> The graph of a system of linear equations is shown. What is the solution (x, y) to the system?

- **A.** (0, 3)
- **B.** (1, 3)
- **C.** (2, 3)
- **D.** (3, 3)

**Correct answer:** C

## #214 · SSQB 9b0a4eae

**Algebra · Linear equations in two variables · Medium**

**Picture needed:** Graph of the rectangle-perimeter line, with the point (8, 10)

**Current state:** image_url points to 214.png, which does not exist.

**Question:**

> The graph in the xy-plane models the possible combinations of length x, in meters (m), and width y, in meters, for a rectangle with a perimeter of 36 m. Which statement is the best interpretation of the point (8, 10) in this context?

- **A.** The length is 10 m less than the perimeter, and the width is 8 m less than the perimeter.
- **B.** The length is 10 m, and the width is 8 m.
- **C.** The length is 8 m, and the width is 10 m.
- **D.** The length is 8 m less than the perimeter, and the width is 10 m less than the perimeter.

**Correct answer:** C

## #215 · SSQB 744ee7d7

**Algebra · Linear inequalities in one or two variables · Easy**

**Picture needed:** Graph of the shaded region (y >= 36)

**Current state:** image_url points to 215.png, which does not exist.

**Question:**

> The shaded region shown in the graph represents all the solutions to which inequality?

- **A.** x <= 36
- **B.** x >= 36
- **C.** y <= 36
- **D.** y >= 36

**Correct answer:** D

## #278 · SSQB ID not found

**Advanced Math · Nonlinear functions · Easy**

**Picture needed:** Graph of the first part of the experiment (the stem graph)

**Current state:** The four answer-choice graphs (278A-D.png) exist; the stem graph 278.png does not.

**Question:**

> During the first part of an experiment, a ball was launched from a 7-foot-tall platform. The graph shows the height y, in feet, of the ball x seconds after it was launched during the first part of the experiment. During the second part of the experiment, the ball was launched the same way, but from a platform that is 2 feet shorter than the first platform. Which of the following graphs could represent the height y, in feet, of the ball x seconds after it was launched during the second part of the experiment?

- Choices A-D are pictures (278A-D.png)

**Correct answer:** B

---

**To fix one:** save the picture as `public/question-images/{id}.png`, delete its line from `NEEDS_IMAGE` in `src/lib/firebase.js`, then deploy. Until then, students never get these 10 questions.
