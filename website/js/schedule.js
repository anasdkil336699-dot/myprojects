// Scheduling: a day-by-day simulation from today until all work is planned.
//
// For every day:
// 1. Capacity = the student's available hours that day
//    (default hours, unless the student changed that specific day).
// 2. For every unfinished project:
//      daily need = remaining hours / days left until the deadline (inclusive).
//    The need is recalculated every day, so less work today means a higher
//    need on the following days.
// 3. The capacity is split between projects in proportion to their need.
//    - If total need > capacity: each project gets its share and the day
//      has a shortage (total need - capacity).
//    - If total need <= capacity: the extra time is also split by need,
//      so projects finish early and gain slack (a buffer).
//    A project never gets more than its remaining hours; any excess goes
//    back to the other projects.
// 4. Inside a project, its hours go to the work packages in WBS order
//    (finish-to-start). That single path is the project's critical path.
//
// A project whose deadline has passed is treated as having 1 day left.

const EPSILON = 1 / 60;  // one minute: smaller leftovers are ignored
const MAX_DAYS = 366;    // stop if work can never be finished (e.g. 0 hours/day)

function hoursForDate(settings, date) {
  const custom = settings.hoursByDate[date];
  return custom !== undefined ? Number(custom) : Number(settings.defaultHours);
}

// Splits `capacity` in proportion to `need`, without giving any project
// more than `remaining`. Returns an array of hours (same order as input).
function splitCapacity(entries, capacity) {
  const alloc = entries.map(() => 0);
  let open = entries.map((_, i) => i);
  let left = capacity;

  while (left > EPSILON && open.length > 0) {
    const totalNeed = open.reduce((s, i) => s + entries[i].need, 0);
    const capped = [];
    let given = 0;
    for (const i of open) {
      const share = left * entries[i].need / totalNeed;
      const room = entries[i].remaining - alloc[i];
      const amount = Math.min(share, room);
      alloc[i] += amount;
      given += amount;
      if (share >= room - EPSILON) capped.push(i);
    }
    left -= given;
    if (capped.length === 0) break;          // everything was handed out
    open = open.filter(i => !capped.includes(i));
  }
  return alloc;
}

function buildSchedule(projects, settings, today) {
  const tasks = {};    // taskId -> { startDate, endDate, late, perDay: { date: hours } }
  const summary = {};  // projectId -> see below
  const days = [];     // [{ date, capacity, need, shortage, items: [{ projectId, taskId, hours }] }]

  const states = projects.map(p => {
    const queue = allTasks(p).filter(t => !t.done).map(t => ({ task: t, left: Number(t.hours) || 0 }));
    const remaining = queue.reduce((s, q) => s + q.left, 0);
    summary[p.id] = {
      remaining,
      todayNeed: 0,
      finishDate: null,
      slackDays: null,
      shortHours: 0,
      late: false,
      done: remaining <= EPSILON,
      overdue: p.deadline < today,
      unscheduled: false
    };
    // Deadline already passed: everything left is missing.
    if (p.deadline < today && remaining > EPSILON) summary[p.id].shortHours = remaining;
    return { project: p, queue, remaining };
  });

  for (let i = 0; i < MAX_DAYS; i++) {
    const active = states.filter(s => s.remaining > EPSILON);
    if (active.length === 0) break;

    const date = addDays(today, i);
    const capacity = Math.max(0, hoursForDate(settings, date) || 0);

    const entries = active.map(s => {
      const daysLeft = Math.max(1, daysBetween(date, s.project.deadline) + 1);
      return { state: s, need: s.remaining / daysLeft, remaining: s.remaining };
    });
    const totalNeed = entries.reduce((sum, e) => sum + e.need, 0);
    if (i === 0) entries.forEach(e => { summary[e.state.project.id].todayNeed = e.need; });

    const alloc = splitCapacity(entries, capacity);
    const day = { date, capacity, need: totalNeed, shortage: Math.max(0, totalNeed - capacity), items: [] };

    entries.forEach((e, k) => {
      let hours = alloc[k];
      const s = e.state;
      // Fill work packages in WBS order.
      while (hours > EPSILON && s.queue.length > 0) {
        const head = s.queue[0];
        const amount = Math.min(hours, head.left);
        const info = tasks[head.task.id] || (tasks[head.task.id] = { startDate: date, endDate: null, late: false, perDay: {} });
        info.perDay[date] = (info.perDay[date] || 0) + amount;
        day.items.push({ projectId: s.project.id, taskId: head.task.id, hours: amount });
        head.left -= amount;
        hours -= amount;
        if (head.left <= EPSILON) {
          info.endDate = date;
          info.late = date > s.project.deadline;
          s.queue.shift();
        }
      }
      s.remaining = s.queue.reduce((sum, q) => sum + q.left, 0);
      const sum = summary[s.project.id];
      if (s.remaining <= EPSILON && !sum.finishDate) sum.finishDate = date;
      if (date === s.project.deadline) sum.shortHours = s.remaining > EPSILON ? s.remaining : 0;
    });

    days.push(day);
  }

  // Final status per project.
  for (const s of states) {
    const sum = summary[s.project.id];
    if (sum.done) continue;
    if (!sum.finishDate) {
      sum.unscheduled = true;      // could not be finished within MAX_DAYS
      sum.late = true;
      for (const q of s.queue) if (tasks[q.task.id]) tasks[q.task.id].late = true;
      continue;
    }
    sum.slackDays = daysBetween(sum.finishDate, s.project.deadline);
    sum.late = sum.slackDays < 0 || sum.shortHours > EPSILON;
  }

  return { tasks, summary, days };
}

// ---------- Formatting ----------

function roundQuarter(h) {
  return Math.round(h * 4) / 4;
}

function formatHours(h) {
  const r = roundQuarter(h);
  return (Number.isInteger(r) ? r : r.toFixed(2).replace(/0$/, '')) + ' ' + t('h');
}

function formatShort(str) {
  return parseDate(str).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' });
}

function formatWeekday(str) {
  return parseDate(str).toLocaleDateString(dateLocale(), { weekday: 'short', day: 'numeric', month: 'short' });
}

function formatRange(startDate, endDate) {
  if (!endDate) return formatShort(startDate) + ' – ?';
  return startDate === endDate ? formatShort(startDate)
    : formatShort(startDate) + ' – ' + formatShort(endDate);
}
