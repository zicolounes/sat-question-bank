# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students preparing for the digital SAT.** First, students tutored through Lounes Learning; the app is also open to anyone who signs up. They practice mostly on a laptop, in sit-down sessions at a desk, close to how they will take the real test.
- **The instructor (one admin account).** Curates the question bank (adds, edits and fixes questions and their images), watches students' progress and reviews reported questions.

## Product Purpose

A practice app for the SAT. Students drill real SAT questions by subject, domain and skill, take full tests, and review their mistakes. Success means a student knows exactly which kinds of questions they get wrong most, and keeps drilling those until they stop getting them wrong.

## Positioning

Free question banks hand students a pile of questions. This one turns every answer into a clear picture of the question types the student misses most, then lets them drill exactly those. Behind it is a tutor who curates the bank and can see each student's weak spots.

## Operating Context

- Laptop-first study sessions. Full tests mirror the timed digital SAT.
- Questions come from the College Board Student Question Bank (SSQB). Page exports live in `import-export/`; the bank lives in Firestore (`questions` collection, mirrored in `data/questions.json`).
- Questions are tagged by subject (Math or English), domain, skill and difficulty. Those tags are how mistakes get grouped.

## Capabilities and Constraints

- Practice sessions with set builder, feedback and scoring; full tests; past test history; review mistakes; progress by topic; streaks, challenges, milestones and leaderboard; profile.
- Instructor tools: add, edit and browse questions; student list; question reports.
- A question that needs a figure but has none is hidden from students (`NEEDS_IMAGE` in `src/lib/firebase.js`) and shown to the admin with a badge.
- Stack: React (Create React App), Tailwind CSS, Firebase Auth and Firestore, deployed manually to Firebase Hosting.
- Undecided: phone use is secondary; how much the phone experience matters is not settled.

## Brand Commitments

- Product name: **Lounes Learning**. It shares a brand family with the separate Lounes Learning site. The SAT app keeps its own distinguishing identity within that family (recorded in code and DESIGN.md when written, not here).

## Evidence on Hand

- The real question bank: 463 questions, with figures in `public/question-images/`.
- College Board export pages in `import-export/`.
- No testimonials, score-improvement figures or user counts exist. Do not invent any.

## Product Principles

1. **Show students their weak spots.** Every screen should help a student see which question types they miss and get to drilling them quickly.
2. **Practice should feel like the real test.** Laptop-first, faithful to the digital SAT where it counts.
3. **Every question must be answerable.** A question with a missing figure or garbled text never reaches a student.
4. **The tutor stays in the loop.** Student data should make the instructor's guidance easier.
