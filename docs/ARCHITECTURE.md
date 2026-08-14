# Architecture

## Design principles

Momentum is deliberately small and local. A student should be able to open it on an old laptop, lose connectivity, and continue planning. The application therefore uses browser-native capabilities instead of a framework, backend, or external model.

## Data flow

```text
Task capture → localStorage → scoring engine → ranked work → time-box planner → UI
                                 ↘ load-risk model ↗
Energy check-in ────────────────────────────────↗
```

`src/planner.js` contains pure deterministic functions. `src/app.js` owns local state and DOM rendering. The split makes the decision engine testable outside a browser.

## Ranking model

The ranking model combines five interpretable signals:

1. Urgency rises in steps as a deadline enters seven days, three days, one day, and six hours.
2. Impact is supplied by the student on a five-point scale.
3. Duration fit gives quick wins a modest boost without overpowering urgent work.
4. Energy fit rewards tasks that match the student's present capacity.
5. Existing progress adds a small completion boost.

No score is presented without the underlying deadline, energy, duration, and impact context. This keeps the student in control.

## Risk model

Risk is independent of priority. It estimates whether the unfinished work can reasonably fit before the deadline. A task becomes critical when estimated work exceeds 55% of remaining wall-clock time, or when already overdue. This is intentionally conservative and meant as an early signal, not a prediction.

## Offline model

The service worker precaches the application shell and source modules. Task state remains in browser `localStorage`. The Google Font request is decorative only; system font fallbacks preserve full functionality offline.

## Security and privacy

- no backend or third-party analytics;
- no cookies, account, or identity collection;
- HTML from task fields is escaped before rendering;
- static server blocks path traversal;
- reset control lets a user erase/restore the demo workspace.

## Testing

Node's built-in test runner covers ranking, completion filtering, time-budget enforcement, and overload risk. Browser QA captures desktop and mobile layouts and fails on runtime console errors.
