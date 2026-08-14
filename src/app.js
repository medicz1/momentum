import { buildPlan, formatRelativeDue, rankTasks, riskLevel } from "./planner.js";

const STORAGE_KEY = "momentum-v1";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const addHours = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();
const demoTasks = () => [
  { id: crypto.randomUUID(), title: "Shape the research story", course: "PSYC 241", dueAt: addHours(18), minutes: 90, impact: 5, energy: "high", progress: 30, completed: false },
  { id: crypto.randomUUID(), title: "Review neural networks lab", course: "CS 189", dueAt: addHours(42), minutes: 45, impact: 4, energy: "medium", progress: 0, completed: false },
  { id: crypto.randomUUID(), title: "Read chapter 7 and annotate", course: "ECON 102", dueAt: addHours(78), minutes: 35, impact: 3, energy: "low", progress: 10, completed: false },
  { id: crypto.randomUUID(), title: "Polish portfolio case study", course: "DES 210", dueAt: addHours(132), minutes: 60, impact: 4, energy: "medium", progress: 55, completed: false },
  { id: crypto.randomUUID(), title: "Submit weekly reflection", course: "CUTC LAB", dueAt: addHours(8), minutes: 20, impact: 2, energy: "low", progress: 0, completed: false }
];

let state = loadState();
let activeFilter = "active";
let focusTaskId = null;
let secondsLeft = 25 * 60;
let timerId = null;

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || freshState(); }
  catch { return freshState(); }
}
function freshState() { return { tasks: demoTasks(), energy: "medium", availableMinutes: 150, focusMinutes: 0, streak: 1 }; }
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function render() {
  const ranked = rankTasks(state.tasks, state.energy);
  const completed = state.tasks.filter((task) => task.completed).length;
  const percent = state.tasks.length ? Math.round(completed / state.tasks.length * 100) : 0;
  const now = new Date();
  $("#today-date").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
  $("#greeting").textContent = `${now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening"}, Alex`;
  $("#nav-count").textContent = ranked.length;
  $("#week-progress").textContent = `${completed} of ${state.tasks.length} complete`;
  $("#progress-fill").style.width = `${percent}%`;
  $("#completion-metric").textContent = `${percent}%`;
  $("#focus-metric").textContent = `${state.focusMinutes}m`;
  $("#streak-metric").textContent = `${state.streak} day${state.streak === 1 ? "" : "s"}`;
  $("#reflection-copy").textContent = completed ? `You have completed ${completed} task${completed === 1 ? "" : "s"}. Your strongest pattern is turning intention into visible progress.` : "Complete one task to begin seeing a pattern in your work.";
  renderNext(ranked[0]);
  renderPlan();
  renderRisks();
  renderTasks();
}

function renderNext(task) {
  if (!task) {
    $("#top-score").textContent = "All clear";
    $("#next-task-content").innerHTML = `<div class="next-content"><span class="course-tag">SPACE TO BREATHE</span><h2>You cleared the board.</h2><p>Enjoy the pause, or capture something new when you're ready.</p><button class="primary-button" data-add-inline>＋ Add a task</button></div>`;
    $("[data-add-inline]")?.addEventListener("click", openTaskDialog);
    return;
  }
  $("#top-score").textContent = `Priority ${task.score}`;
  $("#next-task-content").innerHTML = `<div class="next-content"><span class="course-tag">${escapeHtml(task.course)}</span><h2>${escapeHtml(task.title)}</h2><p>${formatRelativeDue(task.dueAt)} · ${Math.ceil(task.minutes * (1-task.progress/100))} minutes remaining · ${task.progress}% complete</p><div class="task-actions"><button class="primary-button" data-focus="${task.id}">Start a 25-min focus block →</button><button class="secondary-button" data-complete="${task.id}">Mark complete</button><small>${explainScore(task)}</small></div></div>`;
  $("[data-focus]").addEventListener("click", () => startFocus(task.id));
  $("[data-complete]").addEventListener("click", () => completeTask(task.id));
}

function explainScore(task) {
  const labels = [`impact ${task.impact}/5`, `${task.energy} energy`, formatRelativeDue(task.dueAt).toLowerCase()];
  return `Why this? ${labels.join(" · ")}`;
}

function renderPlan() {
  const plan = buildPlan(state.tasks, state.availableMinutes, state.energy);
  let minuteOffset = 0;
  const formatter = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  $("#timeline").innerHTML = plan.blocks.length ? plan.blocks.map((block) => {
    const time = new Date(Date.now() + minuteOffset * 60_000); minuteOffset += block.minutes + 5;
    return `<div class="timeline-item"><span class="timeline-time">${formatter.format(time)}</span><span class="timeline-line"></span><div class="timeline-task"><strong>${escapeHtml(block.title)}</strong><small>${escapeHtml(block.course)} · ${escapeHtml(block.reason)}</small></div><span class="duration">${block.minutes} min</span></div>`;
  }).join("") : `<div class="empty-state">No active work to plan. Your attention is yours.</div>`;
}

function renderRisks() {
  const risky = state.tasks.filter((task) => !task.completed && riskLevel(task) !== "safe").sort((a,b) => new Date(a.dueAt)-new Date(b.dueAt));
  $("#risk-title").textContent = risky.length ? `${risky.length} task${risky.length===1?" needs":"s need"} attention` : "Your week looks balanced";
  $("#risk-copy").textContent = risky.length ? "These items have the least room between effort and deadline." : "There is enough breathing room between effort and deadlines.";
  $("#risk-list").innerHTML = risky.slice(0,3).map((task) => `<div class="risk-item"><span class="risk-badge ${riskLevel(task)}"></span><span>${escapeHtml(task.title)} · ${formatRelativeDue(task.dueAt)}</span></div>`).join("");
}

function renderTasks() {
  const tasks = state.tasks.filter((task) => activeFilter === "all" || !task.completed).sort((a,b) => new Date(a.dueAt)-new Date(b.dueAt));
  $("#tasks-table").innerHTML = tasks.length ? tasks.map((task) => `<div class="task-row ${task.completed ? "completed" : ""}"><button class="check-button ${task.completed ? "done" : ""}" data-toggle="${task.id}" aria-label="${task.completed ? "Reopen" : "Complete"} ${escapeHtml(task.title)}">${task.completed ? "✓" : ""}</button><div class="task-main"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.course)}</small></div><span class="task-meta">${formatRelativeDue(task.dueAt)}</span><span class="task-meta">${task.minutes} min · ${task.energy}</span><span class="risk-pill ${riskLevel(task)}">${riskLevel(task)}</span><button class="delete-task" data-delete="${task.id}" aria-label="Delete ${escapeHtml(task.title)}">×</button></div>`).join("") : `<div class="empty-state">Nothing here yet.</div>`;
  $$('[data-toggle]').forEach((button) => button.addEventListener("click", () => toggleTask(button.dataset.toggle)));
  $$('[data-delete]').forEach((button) => button.addEventListener("click", () => deleteTask(button.dataset.delete)));
}

function openTaskDialog() {
  const input = $("#task-form [name=dueAt]");
  const soon = new Date(Date.now() + 48*3_600_000); soon.setMinutes(0,0,0);
  input.value = new Date(soon.getTime()-soon.getTimezoneOffset()*60_000).toISOString().slice(0,16);
  $("#task-dialog").showModal();
}
function completeTask(id) { const task=state.tasks.find((item)=>item.id===id); if(task){task.completed=true;task.progress=100;saveState();render();toast("Task complete — that's momentum.");} }
function toggleTask(id) { const task=state.tasks.find((item)=>item.id===id); if(task){task.completed=!task.completed;task.progress=task.completed?100:0;saveState();render();} }
function deleteTask(id) { state.tasks=state.tasks.filter((task)=>task.id!==id);saveState();render();toast("Task removed."); }
function startFocus(id) { focusTaskId=id;secondsLeft=25*60;const task=state.tasks.find((item)=>item.id===id);$("#focus-title").textContent=task.title;updateTimer();$("#focus-dialog").showModal();runTimer(); }
function runTimer(){clearInterval(timerId);$("#timer-toggle").textContent="Pause";timerId=setInterval(()=>{secondsLeft--;updateTimer();if(secondsLeft<=0){clearInterval(timerId);toast("Focus block complete!");}},1000)}
function updateTimer(){const minutes=Math.floor(secondsLeft/60).toString().padStart(2,"0");const seconds=(secondsLeft%60).toString().padStart(2,"0");$("#timer").textContent=`${minutes}:${seconds}`;}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function escapeHtml(text){return String(text).replace(/[&<>'"]/g,(char)=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);}

$$('.nav-item').forEach((button)=>button.addEventListener("click",()=>{$$('.nav-item').forEach((item)=>item.classList.remove("active"));button.classList.add("active");$$('.view').forEach((view)=>view.classList.remove("active"));$(`#${button.dataset.view}-view`).classList.add("active");$(".sidebar").classList.remove("open");}));
$$('[data-energy]').forEach((button)=>button.addEventListener("click",()=>{state.energy=button.dataset.energy;saveState();$$('[data-energy]').forEach((item)=>{item.classList.toggle("selected",item===button);item.setAttribute("aria-checked",item===button)});$("#energy-note").textContent={low:"Gentle wins that keep you moving.",medium:"Balanced tasks with room to breathe.",high:"Use the spark for deep, demanding work."}[state.energy];render();}));
$$('[data-filter]').forEach((button)=>button.addEventListener("click",()=>{activeFilter=button.dataset.filter;$$('[data-filter]').forEach((item)=>item.classList.toggle("selected",item===button));renderTasks();}));
$("#add-task").addEventListener("click",openTaskDialog);$("[data-close]").addEventListener("click",()=>$("#task-dialog").close());
$("#task-form").addEventListener("submit",(event)=>{event.preventDefault();const data=new FormData(event.currentTarget);state.tasks.push({id:crypto.randomUUID(),title:data.get("title"),course:data.get("course"),dueAt:new Date(data.get("dueAt")).toISOString(),minutes:Number(data.get("minutes")),impact:Number(data.get("impact")),energy:data.get("energy"),progress:0,completed:false});saveState();event.currentTarget.reset();$("#task-dialog").close();render();toast("Task added. Your plan has adapted.");});
$("#reset-demo").addEventListener("click",()=>{state=freshState();saveState();render();toast("Demo data restored.");});
$("#replan").addEventListener("click",()=>{renderPlan();toast("Plan rebuilt around your current energy.");});
$("#mobile-menu").addEventListener("click",()=>$(".sidebar").classList.toggle("open"));
$("[data-focus-close]").addEventListener("click",()=>{clearInterval(timerId);$("#focus-dialog").close();});
$("#timer-toggle").addEventListener("click",(event)=>{if(timerId){clearInterval(timerId);timerId=null;event.currentTarget.textContent="Resume";}else runTimer();});
$("#complete-focus").addEventListener("click",()=>{const elapsed=Math.max(1,Math.round((25*60-secondsLeft)/60));state.focusMinutes+=elapsed;completeTask(focusTaskId);clearInterval(timerId);$("#focus-dialog").close();});

if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
render();
