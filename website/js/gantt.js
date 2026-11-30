// Gantt Chart: one chart for all projects.
// - Columns are days, starting today.
// - First row: planned hours vs available hours per day (resource loading).
// - Each project has a summary row (its daily hours) with a milestone (◆)
//   on its deadline, followed by one row per work package.
// - Each cell shows the hours planned for that work package on that day,
//   taken from the schedule (see schedule.js).

const GANTT_MAX_DAYS = 60;

function hoursNumber(h) {
  const r = roundQuarter(h);
  if (r === 0 && h > EPSILON) return '‹¼'; // a few minutes only
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
}

// Lists the work packages of a project with their WBS codes.
function codedTasks(project) {
  const list = [];
  project.wbs.forEach((phase, i) => phase.items.forEach((item, j) => item.tasks.forEach((task, k) => {
    list.push({ code: `${i + 1}.${j + 1}.${k + 1}`, task });
  })));
  return list;
}

// One cell of a bar row. perDay: { date: hours }.
function barCell(dates, idx, perDay, cls, deadline, isProjectRow) {
  const date = dates[idx];
  const hours = perDay[date] || 0;
  const classes = ['g-cell'];
  if (idx === 0) classes.push('g-today');
  if (date === deadline) classes.push('g-deadline');

  let inner = '';
  if (hours > EPSILON) {
    const prev = idx > 0 && (perDay[dates[idx - 1]] || 0) > EPSILON;
    const next = idx < dates.length - 1 && (perDay[dates[idx + 1]] || 0) > EPSILON;
    const late = date > deadline;
    const barCls = ['g-bar', cls];
    if (!prev) barCls.push('g-start');
    if (!next) barCls.push('g-end');
    if (late) barCls.push('g-late');
    const title = formatWeekday(date) + ': ' + formatHours(hours) + (late ? ' · ' + t('lateTitle') : '');
    inner += `<div class="${barCls.join(' ')}" title="${title}">${hoursNumber(hours)}</div>`;
  }
  if (isProjectRow && date === deadline) {
    inner += `<span class="g-milestone" title="${t('deadline')}: ${formatDate(deadline)}">◆</span>`;
  }
  return `<td class="${classes.join(' ')}">${inner}</td>`;
}

function renderGantt(projects, settings, schedule) {
  if (projects.length === 0) {
    return `<p class="empty">${t('ganttEmpty')}</p>`;
  }

  const today = todayStr();

  // Range: today until the last deadline or the last planned day.
  let end = today;
  for (const p of projects) if (p.deadline > end) end = p.deadline;
  for (const d of schedule.days) if (d.items.length > 0 && d.date > end) end = d.date;
  const total = daysBetween(today, end) + 1;
  const count = Math.min(GANTT_MAX_DAYS, total);
  const dates = Array.from({ length: count }, (_, i) => addDays(today, i));

  // Planned hours per day (all projects) and per project.
  const plannedByDate = {};
  const projectDay = {};
  for (const d of schedule.days) {
    for (const it of d.items) {
      plannedByDate[d.date] = (plannedByDate[d.date] || 0) + it.hours;
      const pd = projectDay[it.projectId] || (projectDay[it.projectId] = {});
      pd[d.date] = (pd[d.date] || 0) + it.hours;
    }
  }

  const head = dates.map((date, i) => `
    <th class="g-day${i === 0 ? ' g-today' : ''}">
      <span>${i === 0 ? t('today') : parseDate(date).toLocaleDateString(dateLocale(), { weekday: 'short' })}</span>
      <strong>${parseDate(date).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' })}</strong>
    </th>`).join('');

  // Resource loading row: planned / available.
  const loadCells = dates.map((date, i) => {
    const cap = hoursForDate(settings, date);
    const planned = plannedByDate[date] || 0;
    const day = schedule.days.find(d => d.date === date);
    const short = day && day.shortage > EPSILON;
    return `<td class="g-cell g-load${i === 0 ? ' g-today' : ''}${short ? ' g-short' : ''}"
      title="${t('loadTitle', { planned: formatHours(planned), cap: formatHours(cap) })}">
      ${hoursNumber(planned)}/${hoursNumber(cap)}</td>`;
  }).join('');

  const sorted = [...projects].sort((a, b) => a.deadline.localeCompare(b.deadline));
  const body = sorted.map(p => {
    const s = schedule.summary[p.id];
    const projectCells = dates.map((_, i) => barCell(dates, i, projectDay[p.id] || {}, 'g-' + p.type, p.deadline, true)).join('');
    const taskRows = codedTasks(p).map(({ code, task }) => {
      const info = schedule.tasks[task.id];
      const perDay = info ? info.perDay : {};
      const cells = dates.map((_, i) => barCell(dates, i, perDay, 'g-' + p.type + ' g-light', p.deadline, false)).join('');
      return `
        <tr class="g-task${task.done ? ' g-done' : ''}">
          <th class="g-name" scope="row">
            <span class="g-code">${code}</span>
            <span class="g-label" dir="auto" title="${escapeHtml(task.name)}">${escapeHtml(task.name)}</span>
            ${task.done ? `<span class="g-check" title="${t('done')}">✓</span>` : ''}
          </th>${cells}
        </tr>`;
    }).join('');

    return `
      <tr class="g-project${s.late ? ' g-project-late' : ''}">
        <th class="g-name" scope="row">
          <span class="dot dot-${p.type}"></span>
          <button class="link-btn g-label" data-action="open" data-id="${p.id}" dir="auto">${escapeHtml(p.name)}</button>
          <span class="g-due">◆ ${formatShort(p.deadline)}</span>
        </th>${projectCells}
      </tr>${taskRows}`;
  }).join('');

  const cut = total > GANTT_MAX_DAYS ? `<p class="muted">${t('ganttCut', { n: GANTT_MAX_DAYS })}</p>` : '';

  return `
    <div class="g-legend">
      <span><i class="lg-bar"></i>${t('legendBar')}</span>
      <span><i class="lg-milestone">◆</i>${t('legendMilestone')}</span>
      <span><i class="lg-late"></i>${t('legendLate')}</span>
      <span><i class="lg-load">3/4</i>${t('legendLoad')}</span>
    </div>
    <div class="gantt-scroll">
      <table class="gantt">
        <thead>
          <tr><th class="g-name g-corner">${t('ganttWork')}</th>${head}</tr>
        </thead>
        <tbody>
          <tr class="g-load-row"><th class="g-name" scope="row">${t('loadRow')}</th>${loadCells}</tr>
          ${body}
        </tbody>
      </table>
    </div>
    ${cut}`;
}
