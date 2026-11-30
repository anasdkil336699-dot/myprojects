// Interface texts in Arabic (default) and English.
// t('key', { name: 'x' }) returns the text in the current language,
// replacing {name} placeholders.

let currentLang = 'ar';

const TEXTS = {
  // Top bar and footer
  export:            { en: 'Export', ar: 'تصدير' },
  import:            { en: 'Import', ar: 'استيراد' },
  exportTitle:       { en: 'Download a backup of all your data', ar: 'تنزيل نسخة احتياطية من جميع بياناتك' },
  importTitle:       { en: 'Restore data from a backup file', ar: 'استرجاع البيانات من ملف نسخة احتياطية' },
  langToggle:        { en: 'عربي', ar: 'EN' },
  langToggleTitle:   { en: 'التبديل إلى العربية', ar: 'Switch to English' },
  footer:            { en: 'Your data is saved in this browser only. Use Export to keep a backup.',
                       ar: 'بياناتك محفوظة في هذا المتصفح فقط. استخدم "تصدير" للاحتفاظ بنسخة احتياطية.' },

  // Add project form
  addProject:        { en: 'Add a project', ar: 'إضافة مشروع' },
  projectName:       { en: 'Project name', ar: 'اسم المشروع' },
  projectNamePh:     { en: 'e.g. Software Engineering Report', ar: 'مثال: تقرير هندسة البرمجيات' },
  type:              { en: 'Type', ar: 'النوع' },
  deadline:          { en: 'Deadline', ar: 'موعد التسليم' },
  addBtn:            { en: 'Add project', ar: 'إضافة المشروع' },
  myProjects:        { en: 'My projects', ar: 'مشاريعي' },
  type_report:       { en: 'Report', ar: 'تقرير' },
  type_programming:  { en: 'Programming', ar: 'برمجة' },
  type_presentation: { en: 'Presentation', ar: 'عرض تقديمي' },
  noProjects:        { en: 'No projects yet. Add your first project above.', ar: 'لا توجد مشاريع بعد. أضف مشروعك الأول من الأعلى.' },

  // Messages and confirmations
  projectAdded:      { en: 'Project added with a ready-made WBS.', ar: 'تمت إضافة المشروع مع WBS جاهز.' },
  deadlinePast:      { en: 'The deadline cannot be in the past.', ar: 'لا يمكن أن يكون موعد التسليم في الماضي.' },
  saveFailed:        { en: 'Could not save. Your browser storage may be full or blocked. Export a backup now.',
                       ar: 'تعذّر الحفظ. قد تكون مساحة المتصفح ممتلئة أو محظورة. صدّر نسخة احتياطية الآن.' },
  deleteConfirm:     { en: 'Delete "{name}" and all its tasks?', ar: 'حذف "{name}" وجميع مهامه؟' },
  deleteNodeConfirm: { en: 'Delete "{name}" and everything under it?', ar: 'حذف "{name}" وكل ما تحته؟' },
  importConfirm:     { en: 'Importing will replace all your current projects. Continue?',
                       ar: 'الاستيراد سيستبدل جميع مشاريعك الحالية. هل تريد المتابعة؟' },
  importDone:        { en: 'Backup imported: {n} project(s).', ar: 'تم استيراد النسخة الاحتياطية: {n} مشروع.' },
  exportDone:        { en: 'Backup file downloaded.', ar: 'تم تنزيل ملف النسخة الاحتياطية.' },
  importInvalidJson: { en: 'The file is not valid JSON.', ar: 'الملف ليس بصيغة JSON صحيحة.' },
  importNotBackup:   { en: 'This file is not a MyProjects backup.', ar: 'هذا الملف ليس نسخة احتياطية من MyProjects.' },

  // Your time
  yourTime:          { en: 'Your time', ar: 'وقتك' },
  hoursPerDay:       { en: 'Available hours per day', ar: 'الساعات المتاحة يوميًا' },
  timeHint:          { en: 'Every day uses this value. Change a single day below if you have more or less time that day.',
                       ar: 'كل يوم يأخذ هذه القيمة. غيّر أي يوم بالأسفل إذا كان وقتك فيه أكثر أو أقل.' },
  today:             { en: 'Today', ar: 'اليوم' },
  dayCustom:         { en: 'Changed for this day', ar: 'تم تغييره لهذا اليوم' },
  dayDefault:        { en: 'Uses the default hours', ar: 'يأخذ الساعات الافتراضية' },
  dayAria:           { en: 'Available hours on {date}', ar: 'الساعات المتاحة يوم {date}' },

  // Today's plan
  todayPlan:         { en: "Today's plan", ar: 'خطة اليوم' },
  zeroToday:         { en: 'You have 0 available hours today.', ar: 'ليس لديك ساعات متاحة اليوم.' },
  nothingToday:      { en: 'Nothing is planned for today.', ar: 'لا يوجد شيء مخطط لليوم.' },
  plannedOf:         { en: '{planned} of {capacity} available', ar: '{planned} من {capacity} متاحة' },
  todayShort:        { en: 'Today your projects need <strong>{need}</strong>, but you have <strong>{cap}</strong> ({short} short). The time is split by each project\'s need.',
                       ar: 'مشاريعك تحتاج اليوم <strong>{need}</strong>، والمتاح لك <strong>{cap}</strong> (ينقصك {short}). تم تقسيم الوقت حسب احتياج كل مشروع.' },

  // Project cards
  deadlinePassed:    { en: 'Deadline passed', ar: 'فات موعد التسليم' },
  dueToday:          { en: 'Due today', ar: 'التسليم اليوم' },
  daysLeft:          { en: '{days} left', ar: 'باقي {days}' },
  timeLeft:          { en: 'Time left', ar: 'الوقت المتبقي' },
  remainingWork:     { en: 'Remaining work', ar: 'العمل المتبقي' },
  needPerDay:        { en: 'Need per day', ar: 'الاحتياج اليومي' },
  plannedFinish:     { en: 'Planned finish', ar: 'الانتهاء المخطط' },
  allDone:           { en: 'All done', ar: 'مكتمل' },
  delete:            { en: 'Delete', ar: 'حذف' },
  openWbs:           { en: 'Open WBS', ar: 'فتح WBS' },

  // Status lines
  status_done:        { en: 'All work packages are done.', ar: 'جميع حزم العمل مكتملة.' },
  status_overdue:     { en: 'Deadline passed with {h} of work left.', ar: 'فات موعد التسليم وباقي {h} من العمل.' },
  status_unscheduled: { en: 'Cannot be scheduled: no available hours.', ar: 'لا يمكن الجدولة: لا توجد ساعات متاحة.' },
  status_late:        { en: 'Not enough time: {h} short before the deadline.', ar: 'الوقت غير كافٍ: ينقصك {h} قبل موعد التسليم.' },
  status_noslack:     { en: 'On track, finishing on the deadline day (no slack).', ar: 'ضمن الخطة، والانتهاء يوم التسليم نفسه (بدون فائض زمني).' },
  status_ok:          { en: 'On track with {d} of slack.', ar: 'ضمن الخطة مع فائض زمني: {d}.' },

  // Project view
  back:              { en: '← All projects', ar: '→ كل المشاريع' },
  wpCount:           { en: '{n} work packages · <strong>{h}</strong> estimated', ar: '{n} حزمة عمل · <strong>{h}</strong> تقديريًا' },
  schedule:          { en: 'Schedule', ar: 'الجدولة' },
  needToday:         { en: 'Need per day (today)', ar: 'الاحتياج اليومي (اليوم)' },
  shortBefore:       { en: 'Short before deadline', ar: 'النقص قبل التسليم' },
  slack:             { en: 'Slack', ar: 'الفائض الزمني (Slack)' },
  lateAdvice:        { en: 'At this pace, <strong>{h}</strong> of work will still be left on the deadline day. Add more available hours, shorten some estimates, or remove work packages you can skip.',
                       ar: 'بهذا المعدل سيبقى <strong>{h}</strong> من العمل يوم التسليم. زِد ساعاتك المتاحة، أو قلّل بعض التقديرات، أو احذف حزم عمل يمكنك الاستغناء عنها.' },
  note1:             { en: 'Need per day = remaining hours ÷ days left until the deadline. It is recalculated every day.',
                       ar: 'الاحتياج اليومي = الساعات المتبقية ÷ الأيام المتبقية حتى موعد التسليم، ويُعاد حسابه كل يوم.' },
  note2:             { en: 'Your available hours are split between your projects by their need. Extra time is split the same way, so projects finish early and gain slack.',
                       ar: 'تُقسَّم ساعاتك المتاحة على مشاريعك حسب احتياج كل مشروع، والوقت الزائد يُقسَّم بنفس النسبة، فتنتهي المشاريع مبكرًا ويتكوّن فائض زمني.' },
  note3:             { en: 'Inside the project, work packages are done in WBS order. This single path is the project\'s <strong>critical path</strong>: any delay uses up the slack.',
                       ar: 'داخل المشروع تُنفَّذ حزم العمل بترتيب WBS، وهذا المسار هو <strong>المسار الحرج</strong> للمشروع: أي تأخير يستهلك الفائض الزمني.' },

  // WBS editor
  wbsTitle:          { en: 'Work Breakdown Structure', ar: 'هيكل تجزئة العمل (WBS)' },
  wbsHint:           { en: 'Rename any item, set the estimated hours of each work package, or add and remove items.',
                       ar: 'غيّر اسم أي عنصر، وحدّد الساعات التقديرية لكل حزمة عمل، أو أضف واحذف عناصر.' },
  addPhase:          { en: '+ Phase', ar: '+ مرحلة' },
  addItem:           { en: '+ Deliverable', ar: '+ مُخرَج' },
  addTask:           { en: '+ Work package', ar: '+ حزمة عمل' },
  wbsEmpty:          { en: 'The WBS is empty. Add a phase to start.', ar: 'الهيكل فارغ. أضف مرحلة للبدء.' },
  noItems:           { en: 'No deliverables yet.', ar: 'لا توجد مخرجات بعد.' },
  noTasks:           { en: 'No work packages yet.', ar: 'لا توجد حزم عمل بعد.' },
  lbl_phase:         { en: 'phase', ar: 'المرحلة' },
  lbl_item:          { en: 'deliverable', ar: 'المُخرَج' },
  lbl_task:          { en: 'work package', ar: 'حزمة العمل' },
  deleteLbl:         { en: 'Delete {x}', ar: 'حذف {x}' },
  nameLbl:           { en: 'Name of {x}', ar: 'اسم {x}' },
  hoursAria:         { en: 'Estimated hours', ar: 'الساعات التقديرية' },
  done:              { en: 'Done', ar: 'منجزة' },
  notScheduled:      { en: 'Not scheduled', ar: 'غير مجدولة' },
  notScheduledTitle: { en: 'No time is available to schedule this work package', ar: 'لا يوجد وقت متاح لجدولة حزمة العمل هذه' },
  lateTitle:         { en: 'Planned to finish after the deadline', ar: 'مخطط انتهاؤها بعد موعد التسليم' },
  plannedDates:      { en: 'Planned dates', ar: 'التواريخ المخططة' },
  newPhase:          { en: 'New phase', ar: 'مرحلة جديدة' },
  newItem:           { en: 'New deliverable', ar: 'مُخرَج جديد' },
  newTask:           { en: 'New work package', ar: 'حزمة عمل جديدة' },

  // Navigation
  navProjects:       { en: 'Projects', ar: 'المشاريع' },
  navGantt:          { en: 'Gantt Chart', ar: 'مخطط جانت' },

  // Gantt Chart
  ganttTitle:        { en: 'Gantt Chart: all projects', ar: 'مخطط جانت لجميع المشاريع' },
  ganttHint:         { en: 'Each cell shows the hours planned for that day. The chart updates automatically when you change your time, estimates or deadlines.',
                       ar: 'كل خانة تعرض الساعات المخططة في ذلك اليوم. يتحدّث المخطط تلقائيًا عند تغيير وقتك أو تقديراتك أو مواعيد التسليم.' },
  ganttEmpty:        { en: 'No projects yet. Add a project to see the chart.', ar: 'لا توجد مشاريع بعد. أضف مشروعًا ليظهر المخطط.' },
  ganttWork:         { en: 'Project / work package', ar: 'المشروع / حزمة العمل' },
  ganttCut:          { en: 'The chart shows the first {n} days only.', ar: 'يعرض المخطط أول {n} يومًا فقط.' },
  loadRow:           { en: 'Planned / available (h)', ar: 'المخطط / المتاح (س)' },
  loadTitle:         { en: '{planned} planned of {cap} available', ar: '{planned} مخططة من {cap} متاحة' },
  legendBar:         { en: 'Planned hours that day', ar: 'الساعات المخططة في اليوم' },
  legendMilestone:   { en: 'Deadline (milestone)', ar: 'موعد التسليم (Milestone)' },
  legendLate:        { en: 'After the deadline', ar: 'بعد موعد التسليم' },
  legendLoad:        { en: 'Planned / available hours', ar: 'الساعات المخططة / المتاحة' },

  // Progress and alerts
  overview:          { en: 'Overview', ar: 'نظرة عامة' },
  overallProgress:   { en: 'Overall progress', ar: 'التقدم العام' },
  progress:          { en: 'Progress', ar: 'التقدم' },
  progressHours:     { en: '{done} of {total} done', ar: 'منجز {done} من {total}' },
  wpDone:            { en: '{d} of {n} work packages done', ar: '{d} من {n} حزمة عمل منجزة' },
  alertsTitle:       { en: 'Alerts', ar: 'التنبيهات' },
  allGood:           { en: 'All your projects are on track.', ar: 'كل مشاريعك ضمن الخطة.' },
  alert_late:        { en: '<strong>{name}</strong>: not enough time, {h} short before the deadline.',
                       ar: '<strong>{name}</strong>: الوقت غير كافٍ، ينقصك {h} قبل موعد التسليم.' },
  alert_overdue:     { en: '<strong>{name}</strong>: the deadline has passed with {h} of work left.',
                       ar: '<strong>{name}</strong>: فات موعد التسليم وباقي {h} من العمل.' },
  alert_behind:      { en: '<strong>{name}</strong>: {n} work package(s) behind the baseline plan.',
                       ar: '<strong>{name}</strong>: {n} حزمة عمل متأخرة عن خط الأساس (Baseline).' },
  alert_due:         { en: '<strong>{name}</strong>: due in {days}, {p}% done.',
                       ar: '<strong>{name}</strong>: باقي على موعد التسليم {days}، والمنجز {p}%.' },
  alert_dueToday:    { en: '<strong>{name}</strong>: due today, {p}% done.',
                       ar: '<strong>{name}</strong>: التسليم اليوم، والمنجز {p}%.' },
  markDone:          { en: 'Mark as done', ar: 'تعليم كمنجزة' },
  behindBadge:       { en: 'Behind', ar: 'متأخرة' },
  behindTitle:       { en: 'Planned to finish on {date} (baseline)', ar: 'كان مخططًا انتهاؤها في {date} (خط الأساس)' },
  rebaseline:        { en: 'Set current plan as baseline', ar: 'اعتماد الخطة الحالية كخط أساس' },
  rebaselineConfirm: { en: 'Replace the baseline dates of the unfinished work packages with the current plan?',
                       ar: 'استبدال تواريخ خط الأساس لحزم العمل غير المنجزة بالخطة الحالية؟' },
  rebaselineDone:    { en: 'The current plan is now the baseline.', ar: 'تم اعتماد الخطة الحالية كخط أساس.' },
  baselineNote:      { en: 'The baseline is the first planned finish date of each work package. If it passes and the work package is not done, it is marked as behind.',
                       ar: 'خط الأساس (Baseline) هو أول تاريخ انتهاء مخطط لكل حزمة عمل. إذا مرّ ولم تُنجز الحزمة تُعلَّم كمتأخرة.' },

  // Units
  h:                 { en: 'h', ar: 'س' }
};

function t(key, params) {
  const entry = TEXTS[key];
  let text = entry ? (entry[currentLang] || entry.en) : key;
  if (params) {
    for (const [k, v] of Object.entries(params)) text = text.split('{' + k + '}').join(v);
  }
  return text;
}

// Gregorian calendar with Latin digits in both languages.
function dateLocale() {
  return currentLang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB';
}

function formatDays(n) {
  const abs = Math.abs(n);
  if (currentLang === 'en') return abs + (abs === 1 ? ' day' : ' days');
  if (abs === 1) return 'يوم واحد';
  if (abs === 2) return 'يومان';
  if (abs >= 3 && abs <= 10) return abs + ' أيام';
  if (abs % 100 >= 11 && abs % 100 <= 99) return abs + ' يومًا';
  return abs + ' يوم';
}

// Applies the language to the static parts of the page (index.html).
function applyStaticTexts() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
}
