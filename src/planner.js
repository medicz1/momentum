export const ENERGY_LEVELS = ["low", "medium", "high"];

export function hoursUntil(dueAt, now = new Date()) {
  return Math.max(0, (new Date(dueAt).getTime() - now.getTime()) / 3_600_000);
}

export function scoreTask(task, energy = "medium", now = new Date()) {
  const hours = hoursUntil(task.dueAt, now);
  const urgency = hours <= 6 ? 100 : hours <= 24 ? 82 : hours <= 72 ? 58 : hours <= 168 ? 34 : 18;
  const impact = Number(task.impact || 3) * 13;
  const durationFit = Math.max(6, 28 - Number(task.minutes || 30) / 6);
  const energyFit = task.energy === energy ? 22 : task.energy === "low" ? 10 : -4;
  const progressBoost = task.progress > 0 ? 8 : 0;
  return Math.round(urgency + impact + durationFit + energyFit + progressBoost);
}

export function rankTasks(tasks, energy = "medium", now = new Date()) {
  return tasks
    .filter((task) => !task.completed)
    .map((task) => ({ ...task, score: scoreTask(task, energy, now) }))
    .sort((a, b) => b.score - a.score || new Date(a.dueAt) - new Date(b.dueAt));
}

export function riskLevel(task, now = new Date()) {
  const hours = hoursUntil(task.dueAt, now);
  const remaining = Number(task.minutes || 0) * (1 - Number(task.progress || 0) / 100);
  if (hours <= 0 || remaining / 60 > hours * 0.55) return "critical";
  if (hours <= 24 || remaining / 60 > hours * 0.3) return "watch";
  return "safe";
}

export function buildPlan(tasks, availableMinutes, energy = "medium", now = new Date()) {
  let remaining = Math.max(0, Number(availableMinutes));
  const blocks = [];
  for (const task of rankTasks(tasks, energy, now)) {
    if (remaining < 10) break;
    const unfinished = Math.ceil(task.minutes * (1 - task.progress / 100));
    const minutes = Math.min(unfinished, remaining, 50);
    if (minutes < 10) continue;
    blocks.push({ taskId: task.id, title: task.title, course: task.course, minutes, score: task.score, reason: explainTask(task, energy, now) });
    remaining -= minutes;
    if (remaining >= 15) remaining -= 5;
  }
  return { blocks, plannedMinutes: Number(availableMinutes) - remaining, bufferMinutes: remaining };
}

export function explainTask(task, energy = "medium", now = new Date()) {
  const hours = hoursUntil(task.dueAt, now);
  if (hours <= 24) return "Due within 24 hours";
  if (task.energy === energy) return `Matches your ${energy} energy`;
  if (task.impact >= 4) return "High impact on your goals";
  return "Best balance of urgency and effort";
}

export function formatRelativeDue(dueAt, now = new Date()) {
  const hours = hoursUntil(dueAt, now);
  if (hours < 1) return "Due in under 1h";
  if (hours < 24) return `Due in ${Math.ceil(hours)}h`;
  return `Due in ${Math.ceil(hours / 24)}d`;
}
