// Data is kept in the browser's localStorage.
// Risk 4 (Data loss) contingency: Export / Import a JSON backup file.

const STORAGE_KEY = 'myprojects.v1';
const DATA_VERSION = 2;
const DEFAULT_HOURS = 4;

function emptyState() {
  return {
    version: DATA_VERSION,
    settings: { defaultHours: DEFAULT_HOURS, hoursByDate: {}, lang: 'ar' },
    projects: []
  };
}

function isValidState(data) {
  return data && typeof data === 'object' && Array.isArray(data.projects) &&
    data.projects.every(p => p && typeof p.name === 'string' && typeof p.deadline === 'string' &&
      Array.isArray(p.wbs) && p.wbs.every(ph => ph && Array.isArray(ph.items) &&
        ph.items.every(it => it && Array.isArray(it.tasks))));
}

// Brings older data up to the current version.
// Version 1 stored estimates in days; version 2 uses hours.
function migrateState(data) {
  if (!data.settings || typeof data.settings !== 'object') data.settings = {};
  const s = data.settings;
  if (!(Number(s.defaultHours) >= 0)) s.defaultHours = DEFAULT_HOURS;
  if (!s.hoursByDate || typeof s.hoursByDate !== 'object') s.hoursByDate = {};
  if (s.lang !== 'en' && s.lang !== 'ar') s.lang = 'ar';

  const fromDays = !data.version || data.version < 2;
  const hoursPerDay = s.defaultHours || DEFAULT_HOURS;
  for (const project of data.projects) {
    for (const task of allTasks(project)) {
      if (task.hours === undefined) {
        const value = Number(task.duration) || 1;
        task.hours = normalizeHours(fromDays ? value * hoursPerDay : value);
      }
      delete task.duration;
    }
  }
  data.version = DATA_VERSION;
  return data;
}

const Storage = {
  load() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return emptyState();
    }
    if (!raw) return emptyState();
    try {
      const data = JSON.parse(raw);
      if (isValidState(data)) return migrateState(data);
    } catch (e) { /* fall through */ }
    // Corrupted data: keep a copy instead of overwriting it silently.
    try { localStorage.setItem(STORAGE_KEY + '.corrupt', raw); } catch (e) {}
    return emptyState();
  },

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  },

  exportFile(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'myprojects-backup-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  // Returns the parsed state, or throws an Error with a readable message.
  parseImport(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('importInvalidJson'); // translation key
    }
    if (!isValidState(data)) {
      throw new Error('importNotBackup');
    }
    return migrateState(data);
  }
};
