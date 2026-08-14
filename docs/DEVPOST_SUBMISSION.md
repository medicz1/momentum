# Devpost submission copy

## Project name

Momentum — Your next step, made clear

## Tagline

An energy-aware workload navigator that turns student overwhelm into one calm, achievable next step.

## Track

Apps

## Inspiration

Student planners are excellent at remembering work and surprisingly poor at helping students begin it. When every assignment looks equally urgent, the result is often paralysis—not productivity. We wanted to build a planner that recognizes two realities: time is limited, and human energy changes throughout the day.

## What it does

Momentum asks a student how much energy they have, then ranks active coursework using deadline urgency, academic impact, remaining effort, progress, and energy fit. It recommends one best next step, explains why, and builds a realistic day plan inside the student's available time.

The app also identifies workload risk before a deadline becomes a crisis, offers a distraction-free focus timer, and reflects progress without guilt-heavy streak mechanics. It works as an installable offline PWA and keeps all coursework on the device.

## How we built it

We used semantic HTML, modern CSS, and dependency-free JavaScript. The core recommendation and risk logic lives in a pure module with deterministic tests. Browser `localStorage` holds private task state, while a service worker caches the app shell for offline use. The interface is responsive from phone to desktop and supports keyboard navigation and reduced-motion preferences.

## Challenges we ran into

The hardest product question was balancing urgency with human capacity. A naive deadline sort always recommends the nearest due date; a pure energy match can ignore a looming crisis. We separated priority from risk: one model chooses the most valuable next action, while another detects when remaining effort is becoming infeasible. That kept recommendations useful and explainable.

We also resisted turning productivity into pressure. Momentum uses calm language, transparent scores, and achievable time blocks rather than shame, leaderboards, or endless notifications.

## Accomplishments that we're proud of

- A recommendation changes instantly when the student changes energy level.
- Every suggested action is accompanied by understandable evidence.
- The day plan never exceeds the selected time budget.
- The full product runs without an account, paid API, framework, or network connection.
- The interface remains polished and usable on both desktop and mobile.
- Core planning behavior is covered by automated tests.

## What we learned

Good student software is not only an optimization problem. It is a trust problem. Students need to understand why software is steering their attention, and they need the freedom to disagree. Explainability and privacy became product features, not technical footnotes.

## What's next for Momentum

We would add student-controlled calendar import, optional on-device syllabus parsing, and private study-group availability. Over time, Momentum could identify each student's energy patterns and suggest better work windows without exporting personal behavior.

## Built with

HTML · CSS · JavaScript · Progressive Web App · Service Worker · LocalStorage · Node.js test runner · HyperFrames

## Links to fill before submission

- Live demo: https://medicz1.github.io/momentum/
- Source code: https://github.com/medicz1/momentum
- Demo video: `[PASTE PUBLIC YOUTUBE/VIMEO URL]`
- Team members and schools: `[ADD ELIGIBLE STUDENT DETAILS]`
