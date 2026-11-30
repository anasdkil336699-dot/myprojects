// Small shared helpers.

function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Dates are stored as local 'YYYY-MM-DD' strings.
function toDateStr(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function todayStr() {
  return toDateStr(new Date());
}

function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(str, n) {
  const d = parseDate(str);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

function daysBetween(fromStr, toStr) {
  return Math.round((parseDate(toStr) - parseDate(fromStr)) / 86400000);
}

function formatDate(str) {
  return parseDate(str).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short', year: 'numeric' });
}

// Accepts Arabic-Indic digits and decimal separators typed by the user.
function parseNumber(value) {
  const latin = String(value).trim()
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[٫,]/g, '.');
  return latin === '' ? NaN : Number(latin);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function allTasks(project) {
  return project.wbs.flatMap(phase => phase.items.flatMap(item => item.tasks));
}

// Progress is weighted by estimated hours: a 6 h work package counts
// more than a 1 h one.
function progressOf(tasks) {
  const totalHours = tasks.reduce((s, x) => s + Number(x.hours || 0), 0);
  const doneTasks = tasks.filter(x => x.done);
  const doneHours = doneTasks.reduce((s, x) => s + Number(x.hours || 0), 0);
  return {
    totalHours,
    doneHours,
    count: tasks.length,
    doneCount: doneTasks.length,
    percent: totalHours > 0 ? Math.round(doneHours / totalHours * 100) : 0
  };
}

// Baseline: the first planned finish date of a work package.
// A work package is behind when that date has passed and it is not done.
function isBehind(task, today) {
  return !task.done && !!task.baselineEnd && task.baselineEnd < today;
}
