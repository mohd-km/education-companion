export const COURSE_DATA = {
  programTitle: 'B.Sc. Psychology & Research',
  currentCourse: 'B.Sc. Psychology & Research',
  subtitle: 'Starter study companion built for simple English + second-language support',

  supportedLanguages: [
    { id: 'ml', label: 'Simple English + Malayalam (മലയാളം)', short: 'Malayalam' },
    { id: 'es', label: 'Simple English + Spanish (Español)', short: 'Spanish' },
    { id: 'en', label: 'Simple English only', short: 'English' }
  ],

  dailyLessonIntro: {
    en: 'Each morning brings one short, basic-English study topic aligned with your syllabus and upcoming exams. Read or listen to the audio, ask the Tutor follow-up doubts, or save favourites in Library.',
    ml: 'സിലബസിനും വരാനിരിക്കുന്ന പരീക്ഷകൾക്കും അനുസരിച്ചുള്ള ഒരു ചെറിയ പഠന വിഷയം എല്ലാ ദിവസവും രാവിലെ ഓർമ്മപ്പെടുത്തലുകളോടെ ലഭിക്കും. അത് വായിക്കാനും ഓഡിയോ കേൾക്കാനും സംശയങ്ങൾ ട്യൂട്ടറോട് ചോദിക്കാനും Library-ൽ Save ചെയ്യാനും സാധിക്കും.',
    es: 'Cada mañana recibes una lección corta en inglés sencillo y español alineada con tu programa. Puedes leerla, escuchar el audio, preguntar dudas al Tutor o guardarla en Library.'
  },

  suggestedQuestions: [
    'How do daily lessons work and what topics do they cover?',
    'Where can I view past daily lessons or save them for later?',
    'What happens if daily lessons are paused or I miss a day?',
    'How can I listen to a daily lesson or ask follow-up doubts?'
  ],

  knowledgeBase: [
    {
      keywords: ['daily lesson', 'daily lessons', 'miss a day', 'paused', 'saved daily'],
      title: 'How Daily Lessons Work',
      source: 'Daily Lessons Feature Guide (data/daily-lessons.json)',
      answer: [
        'Daily lessons deliver one short syllabus-aligned topic each morning with a summary, plain-English notes, and native-language translation.',
        'Tap Open lesson to read it in the full-screen reader, tap Listen for spoken audio, or ask the Tutor follow-up doubts directly.',
        'Delivered lessons remain sequential and non-skipping when paused, and appear under Library -> Lessons with permanent Save to Library support.'
      ],
      translations: {
        ml: 'ഓരോ ദിവസവും രാവിലെ സിലബസിന് അനുസരിച്ചുള്ള ഒരു ചെറിയ പഠന വിഷയം Daily lessons കാർഡിൽ ലഭിക്കും.\n\nഅത് തുറന്ന് വായിക്കാനും Listen അമർത്തി കേൾക്കാനും Library -> Lessons-ൽ നിന്ന് എപ്പോൾ വേണമെങ്കിലും Save ചെയ്യാനും സാധിക്കും.',
        es: 'Las lecciones diarias entregan cada mañana un tema breve de tu programa. Puedes abrirlo para leer, escuchar el audio o guardarlo permanentemente en Library -> Lessons.'
      }
    },
    {
      keywords: ['correlation', 'causation', 'causal', 'experiment', 'confound', 'rm201'],
      title: 'Correlation vs. Causation',
      source: 'RM201 Study Guide: Experimental Design (Ch. 3)',
      answer: [
        'Correlation means two things move together in a pattern.',
        'Causation means one thing actually makes the other happen. Often a hidden third factor moves both.',
        '```text\nCorrelation:   A ~~~~~ B   (linked by pattern or outside factor C)\nCausation:     A ----> B   (A directly causes B)\n```',
        'Think of ice cream sales and sunburns rising together in summer: hot weather causes both, not ice cream.'
      ],
      translations: {
        ml: 'രണ്ടു കാര്യങ്ങൾ ഒരേ സമയം കൂടുകയോ കുറയുകയോ ചെയ്യുന്നതിനെ Correlation എന്ന് പറയുന്നു.\n\nഒന്ന് മറ്റൊന്നിന് നേരിട്ട് കാരണമാകുന്നതിനെയാണ് Causation എന്ന് പറയുന്നത്. ചൂട് കൂടുമ്പോൾ ഐസ്ക്രീം വിൽപ്പനയും വെയിലേറ്റുള്ള പൊള്ളലും ഒരുമിച്ച് കൂടാറുണ്ട് — ഇവിടെ ചൂടാണ് രണ്ടിനും കാരണം.',
        es: 'Correlación significa que dos cosas cambian juntas. Causalidad significa que una provoca directamente a la otra, sin un tercer factor oculto como el calor en verano.'
      }
    },
    {
      keywords: ['statistics', 'st102', 'problem set', 'assignment', 'deadline', 'chapter', 'z-score'],
      title: 'ST102 Assignment 2 Scope & Deadline',
      source: 'ST102 Applied Statistics Syllabus & Calendar',
      answer: [
        'Problem Set 2 covers Chapter 4 (Normal Curve and Z-Scores) and Chapter 5 (Confidence Intervals).',
        'Solve 6 worked questions showing clear step-by-step numbers and write one short plain-English line for each answer.',
        'Submit before 18 December. Check the ST102 guide in Library before starting.'
      ],
      translations: {
        ml: 'അസൈൻമെന്റ് 2-ൽ അധ്യായം 4-ഉം (Z-score) അധ്യായം 5-ഉം (Confidence Intervals) ആണ് ഉൾപ്പെടുന്നത്.\n\n6 കണക്കുകൾ ഘട്ടം ഘട്ടമായി ചെയ്ത് ഡിസംബർ 18-ന് മുമ്പ് സമർപ്പിക്കുക.',
        es: 'La tarea 2 cubre los capítulos 4 (puntajes z) y 5 (intervalos de confianza). Resuelve los 6 ejercicios paso a paso antes del 18 de diciembre.'
      }
    },
    {
      keywords: ['opportunity cost', 'tradeoff', 'economics', 'ec101', 'scarcity'],
      title: 'Opportunity Cost in Everyday Life',
      source: 'EC101 Lecture Notes: Scarcity & Choice (Unit 1)',
      answer: [
        'Opportunity cost is the next best thing you give up whenever you make a choice.',
        'If you spend Friday evening working instead of studying, the missed revision time is your opportunity cost.',
        'Always name the single best alternative you gave up.'
      ],
      translations: {
        ml: 'ഒരു കാര്യം തിരഞ്ഞെടുക്കുമ്പോൾ നാം വിട്ടുകളയുന്ന ഏറ്റവും നല്ല മറ്റൊരു അവസരമാണ് Opportunity Cost.\n\nവെള്ളിയാഴ്ച പഠിക്കുന്നതിന് പകരം ജോലിക്ക് പോയാൽ, നഷ്ടപ്പെട്ട പഠന സമയമാണ് ഇവിടുത്തെ വില.',
        es: 'El costo de oportunidad es la mejor alternativa a la que renuncias al elegir algo con tiempo o dinero limitados.'
      }
    },
    {
      keywords: ['spaced repetition', 'memory', 'recall', 'forgetting', 'cognitive', 'ps101', 'study'],
      title: 'Spaced Repetition & Active Recall',
      source: 'PS101 Cognitive Psychology Notes (Unit 4)',
      answer: [
        'Review short notes across widening gaps (Day 1, Day 3, Day 7, Day 21) instead of reading everything the night before an exam.',
        '```text\nDay 1 Learn --> Day 3 Recall --> Day 7 Recall --> Day 21 Exam Check\n```',
        'Close the book after each chapter and test yourself on 5 short questions from memory.'
      ],
      translations: {
        ml: 'പരീക്ഷയുടെ തലേന്ന് എല്ലാം കൂടി ഇരുന്ന് പഠിക്കുന്നതിനേക്കാൾ, 1, 3, 7, 21 ദിവസങ്ങളുടെ ഇടവേളകളിൽ കുറച്ച് സമയം ആവർത്തിച്ച് പഠിക്കുന്നതാണ് Spaced Repetition.\n\nപുസ്തകം അടച്ച് വെച്ച് 5 ചെറിയ ചോദ്യങ്ങൾക്ക് ഓർമ്മയിൽ നിന്ന് ഉത്തരം പറയാൻ ശ്രമിക്കുക.',
        es: 'Repasar en intervalos crecientes (día 1, 3, 7 y 21) y probar lo que recuerdas con el libro cerrado funciona mucho mejor que estudiar todo la noche anterior.'
      }
    },
    {
      keywords: ['exam', 'schedule', 'date', 'registration', 'resubmission', 're-exam', 'tutorial', 'timeline', 'semester'],
      title: 'Registration, Submission & Exam Windows',
      source: 'Academic Calendar & Courses Timeline',
      answer: [
        'Exam Registration opens 01 to 28 Dec 2026, and Re-exam Registration runs 02 to 20 Jan 2027.',
        'Assignment and Tutorial submissions open 01 to 31 Mar 2027, followed by the Resubmission window on 05 to 20 Apr 2027.',
        'Tap Courses and open Timeline to see every window in date order.'
      ],
      translations: {
        ml: 'പരീക്ഷാ രജിസ്ട്രേഷൻ ഡിസംബർ 1 മുതൽ 28 വരെയും, റീ-എക്സാം രജിസ്ട്രേഷൻ ജനുവരി 2 മുതൽ 20 വരെയുമാണ്.\n\nഅസൈൻമെന്റും ട്യൂട്ടോറിയലും മാർച്ച് 1–31-നും, വീണ്ടും സമർപ്പിക്കാനുള്ള സമയം (Resubmission) ഏപ്രിൽ 5–20-നും ആണ്. Courses ടാബിലെ Timeline നോക്കിയാൽ എല്ലാ തീയതികളും കാണാം.',
        es: 'El registro de exámenes abre del 1 al 28 de dic, el re-examen del 2 al 20 de ene, las entregas del 1 al 31 de mar y los reenvíos del 5 al 20 de abr. Abre Courses y toca Timeline.'
      }
    }
  ],

  initialSavedDoubts: [
    {
      id: 'doubt-1',
      question: 'What is the difference between correlation and causation?',
      savedAt: '02 Dec, 06:15 pm',
      source: 'RM201 Study Guide: Experimental Design (Ch. 3)',
      answer: [
        'Correlation means two measurements move together in a simple pattern. Causation means one directly drives the other.',
        'Check for outside factors before claiming one caused the other.'
      ],
      translations: {
        ml: 'രണ്ടു കാര്യങ്ങൾ ഒരേ സമയം മാറുന്നത് Correlation; ഒന്ന് മറ്റൊന്നിന് നേരിട്ട് കാരണമാകുന്നത് Causation.',
        es: 'Correlación es cambio conjunto; causalidad es cuando una variable provoca directamente a la otra.'
      }
    },
    {
      id: 'doubt-2',
      question: 'How does spaced repetition help before theory exams?',
      savedAt: '29 Nov, 10:40 am',
      source: 'PS101 Cognitive Psychology Notes (Unit 4)',
      answer: [
        'Short reviews spaced a few days apart build much stronger memory than cramming everything in one night.'
      ],
      translations: {
        ml: 'ദിവസങ്ങളുടെ ഇടവേളകളിൽ കുറച്ച് സമയം ആവർത്തിച്ച് പഠിക്കുന്നത് പരീക്ഷയ്ക്ക് ഓർമ്മശക്തി വർദ്ധിപ്പിക്കും.',
        es: 'Repasar en sesiones cortas separadas por varios días fortalece mucho más la memoria que estudiar de golpe.'
      }
    }
  ],

  taskYears: [
    {
      id: 'year-1',
      title: 'Year 1: Foundations',
      subtitle: 'Core theory, statistics, and academic writing',
      items: [
        { id: 't-ps101', code: 'PS101', title: 'Cognitive Psychology Theory Exam', category: 'Exam', credits: 6, due: 'Completed Oct 2026', status: 'completed', libraryId: 'lib-ps101' },
        { id: 't-ec101', code: 'EC101', title: 'Microeconomics Case Study Essay', category: 'Assignment', credits: 6, due: 'Completed Nov 2026', status: 'completed', libraryId: 'lib-ec101' },
        { id: 't-st102', code: 'ST102', title: 'Applied Statistics Problem Set 2', category: 'Assignment', credits: 6, due: 'Due 18 Dec 2026', status: 'pending', libraryId: 'lib-st102' },
        { id: 't-aw104', code: 'AW104', title: 'Academic Writing Term Exam', category: 'Exam', credits: 6, due: 'Scheduled 14 Jan 2027', status: 'scheduled', libraryId: 'lib-aw104' }
      ]
    },
    {
      id: 'year-2',
      title: 'Year 2: Research & Analysis',
      subtitle: 'Research design, data analysis, and capstone',
      items: [
        { id: 't-rm201', code: 'RM201', title: 'Research Methods Proposal & Ethics Form', category: 'Project', credits: 8, due: 'Due 05 Feb 2027', status: 'pending', libraryId: 'lib-rm201' },
        { id: 't-da204', code: 'DA204', title: 'Data Analysis Practical Lab', category: 'Practical', credits: 8, due: 'Scheduled 19 Feb 2027', status: 'scheduled', libraryId: 'lib-da204' },
        { id: 't-cp210', code: 'CP210', title: 'Semester Capstone Viva & Report', category: 'Project', credits: 8, due: 'Scheduled Apr 2027', status: 'scheduled', libraryId: 'lib-rm201' }
      ]
    }
  ],

  timeline: [
    { date: '01–28 Dec 2026', title: 'Exam Registration Window', detail: 'Confirm theory exam subjects and download admit card', status: 'pending' },
    { date: '18 Dec 2026', title: 'ST102 Applied Statistics Problem Set 2', detail: 'Submit Chapters 4–5 worked solutions online', status: 'pending', taskId: 't-st102' },
    { date: '02–20 Jan 2027', title: 'Re-exam / Backlog Registration Window', detail: 'Register any pending or repeat theory papers', status: 'scheduled' },
    { date: '14 Jan 2027', title: 'AW104 Academic Writing Term Exam', detail: '3-hour written exam, Hall B', status: 'scheduled', taskId: 't-aw104' },
    { date: '05 Feb 2027', title: 'RM201 Research Proposal Submission', detail: 'Submit 4-page research design and survey checklist', status: 'pending', taskId: 't-rm201' },
    { date: '19 Feb 2027', title: 'DA204 Data Analysis Practical Lab', detail: 'In-person lab assessment with summary charts', status: 'scheduled', taskId: 't-da204' },
    { date: '01–31 Mar 2027', title: 'Assignment & Tutorial Submission Window', detail: 'Submit Semester 2 written assignments and tutorial sheets', status: 'scheduled' },
    { date: '05–20 Apr 2027', title: 'Resubmission Window', detail: 'Window to resubmit returned coursework or updated drafts', status: 'scheduled' },
    { date: '12 Nov 2026', title: 'EC101 Microeconomics Essay Submitted', detail: 'Graded and recorded (6 credits earned)', status: 'completed', taskId: 't-ec101' },
    { date: '18 Oct 2026', title: 'PS101 Cognitive Psychology Exam Passed', detail: 'Final grade posted (6 credits earned)', status: 'completed', taskId: 't-ps101' }
  ],

  libraryGroups: [
    {
      id: 'lib-year-1',
      title: 'Year 1 Study Materials',
      items: [
        { id: 'lib-st102', code: 'ST102', title: 'Applied Statistics Study Guide & Z-Score Sheet', kind: 'Study Guide', summary: 'Simple step-by-step guide to normal curves, z-scores, and confidence intervals with 3 solved examples.' },
        { id: 'lib-ps101', code: 'PS101', title: 'Cognitive Psychology Memory & Recall Notes', kind: 'Lecture Notes', summary: 'Covers working memory chunks, long-term storage, and why short spaced reviews beat cramming.' },
        { id: 'lib-ec101', code: 'EC101', title: 'Microeconomics Trade-offs & Demand Curves', kind: 'Summary PDF', summary: 'Short plain-English definitions and everyday examples of scarcity and opportunity cost.' },
        { id: 'lib-aw104', code: 'AW104', title: 'Academic Writing Structure & Citation Rubric', kind: 'Exam Rubric', summary: 'Three-sentence answer structure and simple citation checklist for timed exams.' }
      ]
    },
    {
      id: 'lib-year-2',
      title: 'Year 2 Study Materials',
      items: [
        { id: 'lib-rm201', code: 'RM201', title: 'Experimental Design & Correlation vs. Causation', kind: 'Study Guide', summary: 'Plain guide to independent variables, random groups, and spotting hidden outside factors.' },
        { id: 'lib-da204', code: 'DA204', title: 'Data Analysis Practical Lab Walkthrough', kind: 'Lab Manual', summary: 'Step-by-step checklist for cleaning tables and choosing simple summary charts.' }
      ]
    }
  ],

  notifications: [
    { id: 'n-1', level: 'urgent', title: 'ST102 Problem Set 2 due on 18 Dec', detail: 'Covers Chapters 4 and 5. Review the worked z-score sheet in Library before uploading.' },
    { id: 'n-2', level: 'info', title: 'Winter exam registration closes 28 Dec', detail: 'Check your course codes and download your exam pass once confirmed.' }
  ],

  priorityItems: [
    {
      id: 'prio-st102-set2',
      kicker: 'Next up',
      title: 'ST102 Applied Statistics Problem Set 2',
      meta: 'Chapters 4–5 worked solutions · auto-expires after window',
      cta: 'OPEN GUIDE',
      href: '#library/item/lib-st102',
      tone: 'soon',
      ttlHours: 72
    },
    {
      id: 'prio-exam-reg',
      kicker: 'Registration window',
      title: 'Confirm winter exam subjects & admit card',
      meta: 'Check Courses timeline for exam and re-exam windows',
      cta: 'VIEW TIMELINE',
      href: '#courses/timeline',
      tone: 'info',
      ttlHours: 168
    }
  ],

  defaultTutorPreferences: [
    'Prefer short everyday English sentences with numbered steps and one concrete example.',
    'Pair key English terms with a plain second-language explanation when bilingual mode is active.'
  ]
};

export function resolvePriorityExpiryMs(item, baseCreatedMs = Date.now()) {
  if (!item || typeof item !== 'object') return null;
  if (typeof item.expiresAt === 'number' && Number.isFinite(item.expiresAt)) {
    return item.expiresAt;
  }
  if (typeof item.expiresAt === 'string' && item.expiresAt.trim()) {
    const parsed = Date.parse(item.expiresAt);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (typeof item.ttlHours === 'number' && Number.isFinite(item.ttlHours) && item.ttlHours > 0) {
    const startMs = typeof item.createdAt === 'number'
      ? item.createdAt
      : (typeof item.createdAt === 'string' && Number.isFinite(Date.parse(item.createdAt)))
        ? Date.parse(item.createdAt)
        : baseCreatedMs;
    return startMs + item.ttlHours * 3600 * 1000;
  }
  return null;
}

export function isPriorityItemActive(item, nowMs = Date.now(), dismissedIds = new Set(), baseCreatedMs = nowMs) {
  if (!item || !item.id) return false;
  if (dismissedIds && typeof dismissedIds.has === 'function' && dismissedIds.has(item.id)) {
    return false;
  }
  const expiresMs = resolvePriorityExpiryMs(item, baseCreatedMs);
  if (expiresMs !== null && nowMs >= expiresMs) {
    return false;
  }
  return true;
}

export function filterActivePriorityItems(items = [], nowMs = Date.now(), dismissedIds = new Set(), baseCreatedMs = nowMs) {
  return (Array.isArray(items) ? items : []).filter(item =>
    isPriorityItemActive(item, nowMs, dismissedIds, baseCreatedMs)
  );
}
