# Momentum

**Your next step, made clear.** Momentum is an offline-first workload navigator that helps students decide what to do next—not just collect more tasks.

**[Try the live app](https://medicz1.github.io/momentum/)** · **[Watch the demo video in the repository](video/momentum-demo.mp4)**

![Momentum desktop dashboard](docs/screenshots/desktop.png)

## Why Momentum

Most planners assume students have stable energy and perfect estimates. Real student life is messier: five courses compete at once, a 30-minute gap appears unexpectedly, and a high-effort task is impossible after a long day. Momentum turns that context into a calm, explainable plan.

The recommendation engine weighs:

- deadline urgency;
- academic impact;
- remaining effort and current progress;
- the student's available time;
- the student's self-reported energy.

Every recommendation explains itself. There is no black box and no cloud account. Personal coursework stays in the browser.

## Features

- **Best next step:** a ranked recommendation with a plain-language explanation.
- **Energy-aware planning:** low, steady, and high energy modes reshape the plan instantly.
- **Time-boxed day plan:** fills the available window with achievable focus blocks and breaks.
- **Load signals:** flags assignments whose remaining effort is approaching the time available.
- **Focus mode:** a distraction-free 25-minute timer tied to the selected task.
- **Reflection:** completion, focus time, and streak signals without guilt-driven gamification.
- **Offline-first PWA:** installable, responsive, and usable without a connection after first load.
- **Private by default:** task data is stored only in `localStorage`; no analytics or backend.

## Run locally

Requires Node.js 18 or newer. No package installation is needed.

```bash
npm start
```

Open [http://localhost:4173](http://localhost:4173).

To verify the decision engine:

```bash
npm test
npm run check
```

You can also serve the folder with any static web server. Service workers require `localhost` or HTTPS.

## How the recommendation engine works

For each incomplete task, Momentum computes an explainable score:

```text
priority = urgency + academic impact + duration fit + energy fit + progress boost
```

The planner ranks tasks, clips work to a maximum 50-minute block, inserts five-minute transitions, and stops at the user's available time. The load signal separately compares remaining work with time to deadline, preventing a high score from hiding an impossible workload. See [Architecture](docs/ARCHITECTURE.md) for details.

## Project structure

```text
index.html              Accessible application shell
styles.css              Responsive visual system
src/planner.js          Pure recommendation and risk engine
src/app.js              State, rendering, interactions, focus timer
tests/                   Deterministic Node test suite
docs/                    Architecture, submission copy, and demo script
video/                   HyperFrames source for the demo video
```

## Accessibility and privacy

Momentum uses semantic landmarks, visible keyboard focus, an early skip link, labelled controls, native dialogs, reduced-motion support, and responsive layouts. All user data remains on-device. The app does not request an account, network permission, or API key.

## Built during Transform

The product concept, interaction design, implementation, tests, documentation, and demo were created for the CUTC Transform Hackathon. The project targets the **Apps** track and also demonstrates strong product design.

## Roadmap

- Student-controlled calendar import (ICS)
- Optional on-device syllabus extraction
- Shared study blocks with privacy-preserving availability
- Longitudinal energy-pattern suggestions

## License

[MIT](LICENSE) © 2026 Momentum contributors.
