// WBS editor: Phase (1.0) > Deliverable (1.1) > Work Package (1.1.1).
// Codes are not stored; they are computed from the position, so the
// numbering stays correct after any add / delete.

const MIN_HOURS = 0.25;
const MAX_HOURS = 200;

function sumHours(tasks) {
  return tasks.reduce((sum, t) => sum + Number(t.hours || 0), 0);
}

function normalizeHours(value) {
  const n = Math.round(parseNumber(value) * 4) / 4; // steps of 15 minutes
  if (!isFinite(n) || n < MIN_HOURS) return MIN_HOURS;
  return Math.min(n, MAX_HOURS);
}

function newPhase() {
  return { id: newId(), name: t('newPhase'), items: [newDeliverable()] };
}

function newDeliverable() {
  return { id: newId(), name: t('newItem'), tasks: [newWorkPackage()] };
}

function newWorkPackage() {
  return { id: newId(), name: t('newTask'), hours: 1, done: false };
}

// Finds any WBS node by id and returns it with its parent list.
function findNode(project, id) {
  for (const phase of project.wbs) {
    if (phase.id === id) return { node: phase, list: project.wbs, level: 1 };
    for (const item of phase.items) {
      if (item.id === id) return { node: item, list: phase.items, level: 2 };
      for (const task of item.tasks) {
        if (task.id === id) return { node: task, list: item.tasks, level: 3 };
      }
    }
  }
  return null;
}

// labelKey: lbl_phase / lbl_item / lbl_task
function nameInput(node, labelKey) {
  return `<input class="wbs-name" data-field="name" data-id="${node.id}" dir="auto"
    value="${escapeHtml(node.name)}" maxlength="80" aria-label="${t('nameLbl', { x: t(labelKey) })}">`;
}

function deleteButton(node, labelKey) {
  const label = t('deleteLbl', { x: t(labelKey) });
  return `<button class="icon-btn danger" data-action="delete-node" data-id="${node.id}"
    title="${label}" aria-label="${label}">&times;</button>`;
}

function doneCheckbox(task) {
  return `<input type="checkbox" class="wbs-check" data-field="done" data-id="${task.id}"
    ${task.done ? 'checked' : ''} title="${t('markDone')}" aria-label="${t('markDone')}">`;
}

function behindBadge(task) {
  if (!isBehind(task, todayStr())) return '';
  return `<span class="behind" title="${t('behindTitle', { date: formatDate(task.baselineEnd) })}">${t('behindBadge')}</span>`;
}

function taskDates(task, schedule) {
  if (task.done) return `<span class="dates done-text">${t('done')}</span>`;
  const s = schedule.tasks[task.id];
  if (!s) return `<span class="dates late" title="${t('notScheduledTitle')}">${t('notScheduled')}</span>`;
  return `<span class="dates${s.late ? ' late' : ''}"
    title="${s.late ? t('lateTitle') : t('plannedDates')}">${formatRange(s.startDate, s.endDate)}</span>`;
}

function renderWbs(project, schedule) {
  if (project.wbs.length === 0) {
    return `<p class="empty">${t('wbsEmpty')}</p>`;
  }

  return '<ol class="wbs">' + project.wbs.map((phase, i) => {
    const phaseCode = `${i + 1}.0`;
    const phaseTasks = phase.items.flatMap(it => it.tasks);

    const items = phase.items.map((item, j) => {
      const itemCode = `${i + 1}.${j + 1}`;

      const tasks = item.tasks.map((task, k) => `
        <li class="wbs-row level-3${task.done ? ' is-done' : ''}">
          <span class="wbs-code">${itemCode}.${k + 1}</span>
          ${doneCheckbox(task)}
          ${nameInput(task, 'lbl_task')}
          ${behindBadge(task)}
          ${taskDates(task, schedule)}
          <label class="duration">
            <input type="text" inputmode="decimal" data-field="hours" data-id="${task.id}"
              value="${task.hours}" aria-label="${t('hoursAria')}">
            <span>${t('h')}</span>
          </label>
          ${deleteButton(task, 'lbl_task')}
        </li>`).join('');

      return `
        <li class="wbs-group">
          <div class="wbs-row level-2">
            <span class="wbs-code">${itemCode}</span>
            ${nameInput(item, 'lbl_item')}
            <span class="rollup">${formatHours(sumHours(item.tasks))}</span>
            ${deleteButton(item, 'lbl_item')}
          </div>
          <ol class="wbs-children">
            ${tasks || `<li class="wbs-hint">${t('noTasks')}</li>`}
            <li><button class="link-btn" data-action="add-task" data-id="${item.id}">${t('addTask')}</button></li>
          </ol>
        </li>`;
    }).join('');

    return `
      <li class="wbs-group phase">
        <div class="wbs-row level-1">
          <span class="wbs-code">${phaseCode}</span>
          ${nameInput(phase, 'lbl_phase')}
          <span class="rollup">${formatHours(sumHours(phaseTasks))}</span>
          ${deleteButton(phase, 'lbl_phase')}
        </div>
        <ol class="wbs-children">
          ${items || `<li class="wbs-hint">${t('noItems')}</li>`}
          <li><button class="link-btn" data-action="add-item" data-id="${phase.id}">${t('addItem')}</button></li>
        </ol>
      </li>`;
  }).join('') + '</ol>';
}
