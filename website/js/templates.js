// WBS templates per project type, in English and Arabic.
// 3 levels: Phase (1.0) > Deliverable (1.1) > Work Package (1.1.1).
// Estimates are in hours and only exist on work packages.
// Names are copied into the project in the interface language used when
// the project is created; after that they are the student's own text.

const PROJECT_TYPE_KEYS = ['report', 'programming', 'presentation'];

const WBS_TEMPLATES = {
  report: [
    { name: ['Planning', 'التخطيط'], items: [
      { name: ['Requirements', 'المتطلبات'], tasks: [
        ['Read the assignment instructions', 'قراءة تعليمات الواجب', 1],
        ['Choose the topic and outline', 'اختيار الموضوع ووضع المخطط', 1.5]
      ]},
      { name: ['Research', 'البحث'], tasks: [
        ['Collect sources', 'جمع المصادر', 3],
        ['Take notes from sources', 'تدوين الملاحظات من المصادر', 3]
      ]}
    ]},
    { name: ['Writing', 'الكتابة'], items: [
      { name: ['Draft', 'المسودة'], tasks: [
        ['Write the introduction', 'كتابة المقدمة', 2],
        ['Write the main sections', 'كتابة الأقسام الرئيسية', 6],
        ['Write the conclusion', 'كتابة الخاتمة', 1.5]
      ]},
      { name: ['Supporting material', 'المواد الداعمة'], tasks: [
        ['Add figures and tables', 'إضافة الأشكال والجداول', 1.5],
        ['Add references', 'إضافة المراجع', 1]
      ]}
    ]},
    { name: ['Finalizing', 'الإنهاء'], items: [
      { name: ['Review', 'المراجعة'], tasks: [
        ['Proofread and edit', 'التدقيق والتحرير', 2],
        ['Format the document', 'تنسيق المستند', 1.5]
      ]},
      { name: ['Submission', 'التسليم'], tasks: [
        ['Export to PDF and submit', 'التصدير إلى PDF والتسليم', 0.5]
      ]}
    ]}
  ],

  programming: [
    { name: ['Analysis and Design', 'التحليل والتصميم'], items: [
      { name: ['Requirements', 'المتطلبات'], tasks: [
        ['Read the requirements', 'قراءة المتطلبات', 1],
        ['List the features', 'تحديد الخصائص', 1.5]
      ]},
      { name: ['Design', 'التصميم'], tasks: [
        ['Design the UI screens', 'تصميم شاشات الواجهة', 3],
        ['Design the data structure', 'تصميم هيكل البيانات', 2]
      ]}
    ]},
    { name: ['Development', 'التطوير'], items: [
      { name: ['Core features', 'الخصائص الأساسية'], tasks: [
        ['Set up the project', 'تجهيز المشروع', 1.5],
        ['Implement the core features', 'برمجة الخصائص الأساسية', 8]
      ]},
      { name: ['Extra features', 'الخصائص الإضافية'], tasks: [
        ['Implement the extra features', 'برمجة الخصائص الإضافية', 4]
      ]}
    ]},
    { name: ['Testing and Delivery', 'الاختبار والتسليم'], items: [
      { name: ['Testing', 'الاختبار'], tasks: [
        ['Test all features', 'اختبار جميع الخصائص', 3],
        ['Fix bugs', 'إصلاح الأخطاء', 3]
      ]},
      { name: ['Delivery', 'التسليم'], tasks: [
        ['Write the documentation', 'كتابة التوثيق', 2],
        ['Submit the project', 'تسليم المشروع', 0.5]
      ]}
    ]}
  ],

  presentation: [
    { name: ['Preparation', 'التحضير'], items: [
      { name: ['Content', 'المحتوى'], tasks: [
        ['Define the main message', 'تحديد الفكرة الرئيسية', 1],
        ['Research the content', 'البحث عن المحتوى', 3]
      ]},
      { name: ['Structure', 'الهيكل'], tasks: [
        ['Create the outline', 'إعداد المخطط', 1.5]
      ]}
    ]},
    { name: ['Slides', 'الشرائح'], items: [
      { name: ['Design', 'التصميم'], tasks: [
        ['Choose a template', 'اختيار قالب', 1],
        ['Create the slides', 'إعداد الشرائح', 5]
      ]},
      { name: ['Visuals', 'العناصر المرئية'], tasks: [
        ['Add images and charts', 'إضافة الصور والرسوم البيانية', 2]
      ]}
    ]},
    { name: ['Rehearsal and Delivery', 'التدريب والإلقاء'], items: [
      { name: ['Rehearsal', 'التدريب'], tasks: [
        ['Write speaker notes', 'كتابة ملاحظات المتحدث', 1.5],
        ['Rehearse the presentation', 'التدرب على العرض', 2]
      ]},
      { name: ['Delivery', 'التسليم'], tasks: [
        ['Final review and submit', 'المراجعة النهائية والتسليم', 1]
      ]}
    ]}
  ]
};

function typeName(type) {
  return t('type_' + type);
}

// Builds a fresh, editable WBS (with ids) from a template.
function buildWbsFromTemplate(type, lang) {
  const i = lang === 'ar' ? 1 : 0;
  const template = WBS_TEMPLATES[type] || [];
  return template.map(phase => ({
    id: newId(),
    name: phase.name[i],
    items: phase.items.map(item => ({
      id: newId(),
      name: item.name[i],
      tasks: item.tasks.map(task => ({
        id: newId(),
        name: task[i],
        hours: task[2],
        done: false
      }))
    }))
  }));
}
