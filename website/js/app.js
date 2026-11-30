// Main app: state, rendering, and event handlers.

let state = Storage.load();
let openProjectId = null; // project shown in the WBS editor, or null
let currentView = 'projects'; // 'projects' or 'gantt' (when no project is open)
currentLang = state.settings.lang;

const MAX_DAY_HOURS = 24;
const UPCOMING_DAYS_LIMIT = 60; // how many days the "Your time" list can show

function persist() {
  if (!Storage.save(state)) showMessage(t('saveFailed'), 'error');
}

function showMessage(text, kind) {
  const box = document.getElementById('message');
  box.textContent = text;
  box.className = 'message ' + (kind || 'info');
  box.hidden = false;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => { box.hidden = true; }, 5000);
}

function currentSchedule() {
  return buildSchedule(state.projects, state.settings, todayStr());
}

function normalizeDayHours(value) {
  const n = Math.round(parseNumber(value) * 4) / 4;
  if (!isFinite(n) || n < 0) return 0;
  return Math.min(n, MAX_DAY_HOURS);
}

// ---------- Language ----------

function setLanguage(lang) {
  currentLang = lang;
  state.settings.lang = lang;
  persist();
  applyStaticTexts();
  render();
}

// ---------- Projects ----------

function addProject(name, type, deadline) {
  state.projects.push({
    id: newId(),
    name,
    type,
    deadline,
    createdAt: todayStr(),
    wbs: buildWbsFromTemplate(type, currentLang)
  });
  persist();
  render();
}

function deleteProject(id) {
  const project = state.projects.find(p => p.id === id);
  if (!project) return;
  if (!confirm(t('deleteConfirm', { name: project.name }))) return;
  state.projects = state.projects.filter(p => p.id !== id);
  if (openProjectId === id) openProjectId = null;
  persist();
  render();
}

function openProject(id) {
  openProjectId = id;
  render();
  window.scrollTo(0, 0);
}

function closeProject() {
  openProjectId = null;
  render();
}

function currentProject() {
  return state.projects.find(p => p.id === openProjectId) || null;
}

// ---------- Available time ----------

function setDefaultHours(value) {
  if (isNaN(parseNumber(value))) return render(); // not a number: show the old value again
  state.settings.defaultHours = normalizeDayHours(value);
  // Days equal to the new default no longer need their own value.
  for (const [date, h] of Object.entries(state.settings.hoursByDate)) {
    if (h === state.settings.defaultHours) delete state.settings.hoursByDate[date];
  }
  persist();
  render();
}

function setDayHours(date, value) {
  if (isNaN(parseNumber(value))) return render();
  const h = normalizeDayHours(value);
  if (h === state.settings.defaultHours) delete state.settings.hoursByDate[date];
  else state.settings.hoursByDate[date] = h;
  persist();
  render();
}

// Past days are never used again, so remove them from the settings.
function cleanOldDays() {
  const today = todayStr();
  for (const date of Object.keys(state.settings.hoursByDate)) {
    if (date < today) delete state.settings.hoursByDate[date];
  }
}

// ---------- Progress and baseline ----------

const DUE_SOON_DAYS = 3;

function findTaskAnywhere(taskId) {
  for (const project of state.projects) {
    const task = allTasks(project).find(x => x.id === taskId);
    if (task) return task;
  }
  return null;
}

// doneAt keeps the real finish date (useful to compare plan vs actual).
function setTaskDone(taskId, done) {
  const task = findTaskAnywhere(taskId);
  if (!task) return;
  task.done = done;
  if (done) task.doneAt = todayStr();
  else delete task.doneAt;
  persist();
  render();
}

// Saves the first planned finish date of each scheduled work package.
// Returns true when something changed.
function ensureBaselines(schedule) {
  let changed = false;
  for (const project of state.projects) {
    for (const task of allTasks(project)) {
      const info = schedule.tasks[task.id];
      if (!task.done && !task.baselineEnd && info && info.endDate) {
        task.baselineEnd = info.endDate;
        changed = true;
      }
    }
  }
  return changed;
}

function rebaseline(project) {
  if (!confirm(t('rebaselineConfirm'))) return;
  const schedule = currentSchedule();
  for (const task of allTasks(project)) {
    if (task.done) continue;
    const info = schedule.tasks[task.id];
    if (info && info.endDate) task.baselineEnd = info.endDate;
    else delete task.baselineEnd;
  }
  persist();
  render();
  showMessage(t('rebaselineDone'), 'success');
}

function progressBar(percent, small) {
  return `<div class="progress${small ? ' small' : ''}" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
    <div style="width:${percent}%"></div></div>`;
}

// ---------- WBS editing ----------

function addWbsNode(action, parentId) {
  const project = currentProject();
  if (!project) return;
  if (action === 'add-phase') {
    project.wbs.push(newPhase());
  } else {
    const found = findNode(project, parentId);
    if (!found) return;
    if (action === 'add-item') found.node.items.push(newDeliverable());
    if (action === 'add-task') found.node.tasks.push(newWorkPackage());
  }
  persist();
  render();
}

function deleteWbsNode(id) {
  const project = currentProject();
  const found = project && findNode(project, id);
  if (!found) return;
  const { node, list, level } = found;
  const childCount = level === 1 ? node.items.length : level === 2 ? node.tasks.length : 0;
  if (childCount > 0 && !confirm(t('deleteNodeConfirm', { name: node.name }))) return;
  list.splice(list.indexOf(node), 1);
  persist();
  render();
}

function updateWbsField(input) {
  const project = currentProject();
  const found = project && findNode(project, input.dataset.id);
  if (!found) return;
  const node = found.node;

  if (input.dataset.field === 'name') {
    const name = input.value.trim();
    if (name) node.name = name;
    else input.value = node.name; // empty names are not allowed
  } else if (input.dataset.field === 'hours') {
    if (!isNaN(parseNumber(input.value))) node.hours = normalizeHours(input.value);
  } else if (input.dataset.field === 'done') {
    return setTaskDone(node.id, input.checked);
  }
  persist();
  render();
}

function updateProjectField(input) {
  const project = currentProject();
  if (!project) return;
  if (input.dataset.field === 'project-name') {
    const name = input.value.trim();
    if (name) project.name = name;
  } else if (input.dataset.field === 'project-deadline') {
    if (input.value) project.deadline = input.value;
  }
  persist();
  render();
}

// ---------- Rendering: shared ----------

function statusLine(s) {
  if (s.done) return `<p class="status ok">${t('status_done')}</p>`;
  if (s.overdue) return `<p class="status bad">${t('status_overdue', { h: formatHours(s.remaining) })}</p>`;
  if (s.unscheduled && s.shortHours <= EPSILON) return `<p class="status bad">${t('status_unscheduled')}</p>`;
  if (s.late) return `<p class="status bad">${t('status_late', { h: formatHours(s.shortHours) })}</p>`;
  if (s.slackDays === 0) return `<p class="status warn">${t('status_noslack')}</p>`;
  return `<p class="status ok">${t('status_ok', { d: formatDays(s.slackDays) })}</p>`;
}

// ---------- Rendering: home ----------

function buildAlerts(schedule) {
  const today = todayStr();
  const bad = [];
  const warn = [];
  const sorted = [...state.projects].sort((a, b) => a.deadline.localeCompare(b.deadline));

  for (const p of sorted) {
    const s = schedule.summary[p.id];
    if (s.done) continue;
    const name = escapeHtml(p.name);
    const prog = progressOf(allTasks(p));

    if (s.overdue) bad.push(t('alert_overdue', { name, h: formatHours(s.remaining) }));
    else if (s.late && s.shortHours > EPSILON) bad.push(t('alert_late', { name, h: formatHours(s.shortHours) }));

    const behind = allTasks(p).filter(x => isBehind(x, today)).length;
    if (behind > 0) warn.push(t('alert_behind', { name, n: behind }));

    const daysLeft = daysBetween(today, p.deadline);
    if (daysLeft === 0) warn.push(t('alert_dueToday', { name, p: prog.percent }));
    else if (daysLeft > 0 && daysLeft <= DUE_SOON_DAYS) {
      warn.push(t('alert_due', { name, days: formatDays(daysLeft), p: prog.percent }));
    }
  }
  return { bad, warn };
}

function renderOverview(schedule) {
  const panel = document.getElementById('overview-panel');
  if (state.projects.length === 0) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;

  const prog = progressOf(state.projects.flatMap(allTasks));
  const { bad, warn } = buildAlerts(schedule);
  const items = [
    ...bad.map(text => `<li class="alert-item bad">${text}</li>`),
    ...warn.map(text => `<li class="alert-item warn">${text}</li>`)
  ];

  panel.innerHTML = `
    <h2>${t('overview')}</h2>
    <div class="progress-line">
      <span>${t('overallProgress')}</span>
      ${progressBar(prog.percent)}
      <strong>${prog.percent}%</strong>
    </div>
    <p class="muted">${t('progressHours', { done: formatHours(prog.doneHours), total: formatHours(prog.totalHours) })}
      · ${t('wpDone', { d: prog.doneCount, n: prog.count })}</p>
    <h3 class="sub-title">${t('alertsTitle')}</h3>
    ${items.length
      ? `<ul class="alerts">${items.join('')}</ul>`
      : `<p class="status ok">${t('allGood')}</p>`}`;
}

function renderTimePanel() {
  const panel = document.getElementById('time-panel');
  const today = todayStr();
  const lastDeadline = state.projects.reduce((max, p) => p.deadline > max ? p.deadline : max, today);
  const count = Math.min(UPCOMING_DAYS_LIMIT, daysBetween(today, lastDeadline) + 1);

  const days = [];
  for (let i = 0; i < count; i++) {
    const date = addDays(today, i);
    const custom = state.settings.hoursByDate[date] !== undefined;
    days.push(`
      <label class="day${custom ? ' custom' : ''}${i === 0 ? ' today' : ''}" title="${custom ? t('dayCustom') : t('dayDefault')}">
        <span>${i === 0 ? t('today') : formatWeekday(date)}</span>
        <input type="text" inputmode="decimal" data-field="day-hours" data-date="${date}"
          value="${hoursForDate(state.settings, date)}" aria-label="${t('dayAria', { date: formatDate(date) })}">
      </label>`);
  }

  panel.innerHTML = `
    <div class="time-head">
      <h2>${t('yourTime')}</h2>
      <label class="default-hours">
        ${t('hoursPerDay')}
        <input type="text" inputmode="decimal" data-field="default-hours" value="${state.settings.defaultHours}">
      </label>
    </div>
    <p class="muted">${t('timeHint')}</p>
    <div class="days">${days.join('')}</div>`;
}

function renderTodayPlan(schedule) {
  const panel = document.getElementById('today-panel');
  const today = todayStr();
  const day = schedule.days[0] && schedule.days[0].date === today ? schedule.days[0] : null;

  if (state.projects.length === 0) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;

  if (!day || day.items.length === 0) {
    const reason = day && day.capacity === 0 ? t('zeroToday') : t('nothingToday');
    panel.innerHTML = `<h2>${t('todayPlan')}</h2><p class="empty">${reason}</p>`;
    return;
  }

  // Group today's work by project, keeping the project order.
  const groups = [];
  for (const item of day.items) {
    let g = groups.find(x => x.projectId === item.projectId);
    if (!g) groups.push(g = { projectId: item.projectId, items: [] });
    g.items.push(item);
  }
  const planned = day.items.reduce((s, it) => s + it.hours, 0);

  const list = groups.map(g => {
    const project = state.projects.find(p => p.id === g.projectId);
    const total = g.items.reduce((s, it) => s + it.hours, 0);
    const rows = g.items.map(it => {
      const task = allTasks(project).find(x => x.id === it.taskId);
      return `<li>
        <label class="plan-task">
          <input type="checkbox" data-field="done" data-id="${task.id}" title="${t('markDone')}">
          <span dir="auto">${escapeHtml(task.name)}</span>
        </label>
        <strong>${formatHours(it.hours)}</strong></li>`;
    }).join('');
    return `
      <div class="plan-group">
        <div class="plan-project">
          <span class="dot dot-${project.type}"></span>
          <button class="link-btn" data-action="open" data-id="${project.id}" dir="auto">${escapeHtml(project.name)}</button>
          <span class="muted-inline">${formatHours(total)}</span>
        </div>
        <ul class="plan-tasks">${rows}</ul>
      </div>`;
  }).join('');

  const alert = day.shortage > EPSILON
    ? `<div class="alert bad">${t('todayShort', {
        need: formatHours(day.need), cap: formatHours(day.capacity), short: formatHours(day.shortage) })}</div>`
    : '';

  panel.innerHTML = `
    <div class="time-head">
      <h2>${t('todayPlan')}</h2>
      <span class="muted-inline">${t('plannedOf', { planned: formatHours(planned), capacity: formatHours(day.capacity) })}</span>
    </div>
    ${alert}
    ${list}`;
}

function renderProjects(schedule) {
  const list = document.getElementById('project-list');
  if (state.projects.length === 0) {
    list.innerHTML = `<p class="empty">${t('noProjects')}</p>`;
    return;
  }

  const sorted = [...state.projects].sort((a, b) => a.deadline.localeCompare(b.deadline));
  list.innerHTML = sorted.map(p => {
    const s = schedule.summary[p.id];
    const prog = progressOf(allTasks(p));
    const daysLeft = daysBetween(todayStr(), p.deadline);
    const daysLeftText = daysLeft < 0 ? t('deadlinePassed')
      : daysLeft === 0 ? t('dueToday')
      : t('daysLeft', { days: formatDays(daysLeft) });

    return `
      <article class="card${s.late ? ' card-late' : ''}">
        <div class="card-head">
          <h3 dir="auto">${escapeHtml(p.name)}</h3>
          <span class="badge badge-${p.type}">${typeName(p.type)}</span>
        </div>
        <div class="progress-line small">
          ${progressBar(prog.percent, true)}
          <strong>${prog.percent}%</strong>
        </div>
        <dl class="facts">
          <div><dt>${t('deadline')}</dt><dd>${formatDate(p.deadline)}</dd></div>
          <div><dt>${t('timeLeft')}</dt><dd>${daysLeftText}</dd></div>
          <div><dt>${t('remainingWork')}</dt><dd>${formatHours(s.remaining)}</dd></div>
          <div><dt>${t('needPerDay')}</dt><dd>${s.done ? '—' : formatHours(s.todayNeed)}</dd></div>
          <div><dt>${t('plannedFinish')}</dt><dd>${s.done ? t('allDone') : s.finishDate ? formatDate(s.finishDate) : '—'}</dd></div>
        </dl>
        ${statusLine(s)}
        <div class="card-actions">
          <button class="btn btn-danger" data-action="delete" data-id="${p.id}">${t('delete')}</button>
          <button class="btn btn-primary" data-action="open" data-id="${p.id}">${t('openWbs')}</button>
        </div>
      </article>`;
  }).join('');
}

// ---------- Rendering: project view ----------

function renderSchedulePanel(project, s) {
  if (s.done) {
    return `<div class="panel"><h2>${t('schedule')}</h2>${statusLine(s)}</div>`;
  }
  const slackText = s.finishDate && s.slackDays >= 0 ? formatDays(s.slackDays) : '—';
  const advice = s.late
    ? `<div class="alert bad">${t('lateAdvice', { h: formatHours(s.shortHours) })}</div>`
    : '';

  return `
    <div class="panel">
      <h2>${t('schedule')}</h2>
      <div class="stats">
        <div class="stat"><span>${t('remainingWork')}</span><strong>${formatHours(s.remaining)}</strong></div>
        <div class="stat"><span>${t('needToday')}</span><strong>${formatHours(s.todayNeed)}</strong></div>
        <div class="stat"><span>${t('plannedFinish')}</span><strong>${s.finishDate ? formatDate(s.finishDate) : '—'}</strong></div>
        ${s.late
          ? `<div class="stat bad"><span>${t('shortBefore')}</span><strong>${formatHours(s.shortHours)}</strong></div>`
          : `<div class="stat ${s.slackDays === 0 ? 'warn' : 'ok'}"><span>${t('slack')}</span><strong>${slackText}</strong></div>`}
      </div>
      ${advice}
      <ul class="notes">
        <li>${t('note1')}</li>
        <li>${t('note2')}</li>
        <li>${t('note3')}</li>
        <li>${t('baselineNote')}</li>
      </ul>
      <button class="btn btn-ghost rebaseline" data-action="rebaseline">${t('rebaseline')}</button>
    </div>`;
}

function renderProjectView(project, schedule) {
  const tasks = allTasks(project);
  const prog = progressOf(tasks);
  const view = document.getElementById('project-view');
  view.innerHTML = `
    <button class="link-btn back" data-action="back">${t('back')}</button>
    <div class="panel">
      <div class="project-header">
        <label class="grow">
          ${t('projectName')}
          <input data-field="project-name" value="${escapeHtml(project.name)}" maxlength="80" dir="auto">
        </label>
        <label>
          ${t('deadline')}
          <input type="date" data-field="project-deadline" value="${project.deadline}">
        </label>
        <div class="summary">
          <span class="badge badge-${project.type}">${typeName(project.type)}</span>
          <span>${t('wpCount', { n: tasks.length, h: formatHours(sumHours(tasks)) })}</span>
        </div>
      </div>
      <div class="progress-line">
        <span>${t('progress')}</span>
        ${progressBar(prog.percent)}
        <strong>${prog.percent}%</strong>
      </div>
      <p class="muted no-margin">${t('progressHours', { done: formatHours(prog.doneHours), total: formatHours(prog.totalHours) })}
        · ${t('wpDone', { d: prog.doneCount, n: prog.count })}</p>
    </div>
    ${renderSchedulePanel(project, schedule.summary[project.id])}
    <div class="panel">
      <div class="wbs-head">
        <h2>${t('wbsTitle')}</h2>
        <p class="muted">${t('wbsHint')}</p>
      </div>
      ${renderWbs(project, schedule)}
      <button class="btn btn-ghost add-phase" data-action="add-phase">${t('addPhase')}</button>
    </div>`;
}

// ---------- Render ----------

function renderGanttView(schedule) {
  document.getElementById('gantt-view').innerHTML = `
    <div class="panel">
      <h2>${t('ganttTitle')}</h2>
      <p class="muted">${t('ganttHint')}</p>
      ${renderGantt(state.projects, state.settings, schedule)}
    </div>`;
}

function setView(view) {
  currentView = view;
  openProjectId = null;
  render();
  window.scrollTo(0, 0);
}

function render() {
  const project = currentProject();
  if (!project) openProjectId = null;
  const view = project ? 'project' : currentView;
  document.getElementById('home-view').hidden = view !== 'projects';
  document.getElementById('gantt-view').hidden = view !== 'gantt';
  document.getElementById('project-view').hidden = view !== 'project';
  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.view === currentView && !project);
  });
  const schedule = currentSchedule();
  if (ensureBaselines(schedule)) persist();

  // Keep the cursor in the field the user was editing after redrawing.
  const active = document.activeElement;
  const focusSelector = active && active.dataset && active.dataset.field
    ? `[data-field="${active.dataset.field}"]` +
      (active.dataset.id ? `[data-id="${active.dataset.id}"]` : '') +
      (active.dataset.date ? `[data-date="${active.dataset.date}"]` : '')
    : null;

  if (project) {
    renderProjectView(project, schedule);
  } else if (view === 'gantt') {
    renderGanttView(schedule);
  } else {
    renderOverview(schedule);
    renderTimePanel();
    renderTodayPlan(schedule);
    renderProjects(schedule);
  }

  if (focusSelector) {
    const again = document.querySelector('main ' + focusSelector);
    if (again) again.focus();
  }
}

// ---------- Events ----------

function setupEvents() {
  const form = document.getElementById('add-project-form');
  const deadlineInput = document.getElementById('project-deadline');
  deadlineInput.min = todayStr();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('project-name').value.trim();
    const type = document.getElementById('project-type').value;
    const deadline = deadlineInput.value;
    if (!name || !deadline) return;
    if (deadline < todayStr()) {
      showMessage(t('deadlinePast'), 'error');
      return;
    }
    addProject(name, type, deadline);
    form.reset();
    showMessage(t('projectAdded'), 'success');
  });

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => setView(tab.dataset.view));
  });

  document.getElementById('gantt-view').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action="open"]');
    if (btn) openProject(btn.dataset.id);
  });

  document.getElementById('lang-btn').addEventListener('click', () => {
    setLanguage(currentLang === 'ar' ? 'en' : 'ar');
  });

  const home = document.getElementById('home-view');
  home.addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'delete') deleteProject(btn.dataset.id);
    if (btn.dataset.action === 'open') openProject(btn.dataset.id);
  });
  home.addEventListener('change', e => {
    const input = e.target;
    if (input.dataset.field === 'done') setTaskDone(input.dataset.id, input.checked);
    if (input.dataset.field === 'default-hours') setDefaultHours(input.value);
    if (input.dataset.field === 'day-hours') setDayHours(input.dataset.date, input.value);
  });

  const projectView = document.getElementById('project-view');
  projectView.addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'back') closeProject();
    else if (action === 'delete-node') deleteWbsNode(btn.dataset.id);
    else if (action === 'rebaseline') rebaseline(currentProject());
    else addWbsNode(action, btn.dataset.id);
  });

  // 'change' fires when the user leaves the field or presses Enter,
  // so the page is not redrawn while they are still typing.
  projectView.addEventListener('change', e => {
    const input = e.target;
    if (!input.dataset.field) return;
    if (input.dataset.field.startsWith('project-')) updateProjectField(input);
    else updateWbsField(input);
  });

  document.querySelector('main').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('input[data-field]')) e.target.blur();
  });

  document.getElementById('export-btn').addEventListener('click', () => {
    Storage.exportFile(state);
    showMessage(t('exportDone'), 'success');
  });

  const importInput = document.getElementById('import-input');
  document.getElementById('import-btn').addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', () => {
    const file = importInput.files[0];
    importInput.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = Storage.parseImport(reader.result);
        if (!confirm(t('importConfirm'))) return;
        // Keep the language the user is using now.
        data.settings.lang = currentLang;
        state = data;
        openProjectId = null;
        cleanOldDays();
        persist();
        render();
        showMessage(t('importDone', { n: data.projects.length }), 'success');
      } catch (err) {
        showMessage(t(err.message), 'error');
      }
    };
    reader.readAsText(file);
  });
}

cleanOldDays();
persist();
applyStaticTexts();
setupEvents();
render();
