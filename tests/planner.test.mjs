import test from "node:test";
import assert from "node:assert/strict";
import { buildPlan, rankTasks, riskLevel, scoreTask } from "../src/planner.js";

const now = new Date("2026-08-15T12:00:00Z");
const task = (overrides = {}) => ({ id: "a", title: "Essay", course: "WRIT", dueAt: "2026-08-16T12:00:00Z", minutes: 60, impact: 4, energy: "high", progress: 0, completed: false, ...overrides });

test("urgent work scores above distant work", () => {
  assert.ok(scoreTask(task(), "high", now) > scoreTask(task({ dueAt: "2026-08-25T12:00:00Z" }), "high", now));
});

test("ranking removes completed tasks", () => {
  const ranked = rankTasks([task(), task({ id: "b", completed: true })], "medium", now);
  assert.deepEqual(ranked.map((item) => item.id), ["a"]);
});

test("plan respects the available time budget", () => {
  const plan = buildPlan([task({ minutes: 120 })], 40, "high", now);
  assert.equal(plan.blocks[0].minutes, 40);
  assert.ok(plan.plannedMinutes <= 40);
});

test("risk increases when remaining effort exceeds time", () => {
  assert.equal(riskLevel(task({ dueAt: "2026-08-15T13:00:00Z", minutes: 120 }), now), "critical");
  assert.equal(riskLevel(task({ dueAt: "2026-08-25T12:00:00Z", minutes: 30 }), now), "safe");
});
