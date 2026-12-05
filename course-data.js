export const COURSE_DATA = {
  programTitle: 'B.Sc. Psychology & Research',
  degreeName: 'B.Sc. Psychology & Research',
  subtitle: 'Sample 2-year degree configuration (fully editable in course-data.js)',

  suggestedQuestions: [
    'What is the difference between correlation and causation?',
    'When do exam registration and assignment windows open?',
    'Explain opportunity cost with an everyday example',
    'How does spaced repetition improve exam recall?'
  ],

  knowledgeBase: [
    {
      keywords: ['correlation', 'causation', 'causal', 'experiment', 'confound', 'rm201'],
      title: 'Correlation vs. Causation',
      source: 'RM201 Study Guide: Experimental Design (Ch. 3)',
      answer: [
        'Correlation means two variables change together in a predictable pattern, either in the same direction (positive) or opposite directions (negative).',
        'Causation means a change in variable A directly produces the change in variable B. Correlation alone cannot prove causation because a third confounding variable or reverse causality can drive both.',
        '```text\nCorrelation:   A ~~~~~ B   (linked by pattern or confound C)\nCausation:     A ----> B   (verified via random assignment)\n```',
        'Controlled experiments isolate causation by using random assignment and holding outside factors constant.'
      ],
      plainRecap: 'Think of ice cream sales and sunburns rising together in summer: both move together because heat drives both, not because ice cream causes sunburn.'
    },
    {
      keywords: ['statistics', 'st102', 'problem set', 'assignment', 'deadline', 'chapter', 'z-score'],
      title: 'ST102 Assignment 2 Scope & Deadline',
      source: 'ST102 Applied Statistics Syllabus & Calendar',
      answer: [
        'Problem Set 2 covers Chapter 4 (Normal Distribution & Z-Scores) and Chapter 5 (Sampling Distributions & Confidence Intervals).',
        'You need to complete 6 worked problems showing formula steps and brief plain-English interpretation of each 95% confidence interval.',
        'The submission deadline is 18 December. Sample worked sheets are open under ST102 in the Library tab.'
      ],
      plainRecap: 'Do the 6 questions from Chapters 4 and 5, show your steps, and upload before 18 December.'
    },
    {
      keywords: ['opportunity cost', 'tradeoff', 'economics', 'ec101', 'scarcity'],
      title: 'Opportunity Cost in Microeconomics',
      source: 'EC101 Lecture Notes: Scarcity & Choice (Unit 1)',
      answer: [
        'Opportunity cost is the value of the next best alternative you give up whenever you make a choice with limited time, budget, or resources.',
        'For example, if you spend Friday evening working a paid shift instead of revising for an exam, the opportunity cost of that shift is the study progress you gave up.',
        'In exams, always name the single next best alternative rather than listing every possible option.'
      ],
      plainRecap: 'Every choice has a hidden price tag: the best other option you had to skip to do it.'
    },
    {
      keywords: ['spaced repetition', 'memory', 'recall', 'forgetting', 'cognitive', 'ps101', 'study'],
      title: 'Spaced Repetition & Active Recall',
      source: 'PS101 Cognitive Psychology Notes (Unit 4)',
      answer: [
        'Spaced repetition schedules review sessions at widening intervals (Day 1, Day 3, Day 7, Day 21) right before memory fades.',
        'Combining spacing with active recall (closing the textbook and writing explanations from memory) strengthens retrieval far better than passive rereading.',
        '```text\nDay 1 Learn --> Day 3 Recall --> Day 7 Recall --> Day 21 Exam Check\n```',
        'After each chapter, write 5 short recall questions and test yourself without looking at the page.'
      ],
      plainRecap: 'Short reviews spread across several days beat one long cram session, especially when you test yourself from memory.'
    },
    {
      keywords: ['exam', 'schedule', 'date', 'registration', 'resubmission', 're-exam', 'tutorial', 'timeline', 'semester'],
      title: 'Registration, Submission & Exam Windows',
      source: 'Academic Calendar & Degree Timeline',
      answer: [
        'Winter Exam Registration is open 01–28 Dec 2026, and Re-exam / Backlog Registration runs 02–20 Jan 2027.',
        'ST102 Problem Set 2 is due 18 Dec 2026. The main Assignment & Tutorial submission window opens 01–31 Mar 2027, followed by the Resubmission window on 05–20 Apr 2027.',
        'Open Courses and tap Timeline to view every registration, submission, resubmission, and exam date in chronological order.'
      ],
      plainRecap: 'All registration, re-exam, assignment/tutorial, and resubmission windows live inside the chronological Timeline dialog under Courses.'
    }
  ],

  initialSavedDoubts: [
    {
      id: 'doubt-1',
      question: 'What is the difference between correlation and causation?',
      savedAt: '02 Dec, 06:15 pm',
      source: 'RM201 Study Guide: Experimental Design (Ch. 3)',
      answer: [
        'Correlation means two measurements move together in a predictable pattern. Causation means a change in one variable directly produces a change in the other.',
        'To claim causation you need temporal order, covariation, and control for confounding variables.'
      ],
      plainRecap: 'Two things moving together is correlation. Proving one directly drives the other requires ruling out hidden outside factors.'
    },
    {
      id: 'doubt-2',
      question: 'How does spaced repetition help before theory exams?',
      savedAt: '29 Nov, 10:40 am',
      source: 'PS101 Cognitive Psychology Notes (Unit 4)',
      answer: [
        'Reviewing material across widening intervals strengthens memory consolidation far better than last-minute cramming.',
        'Pair each review with active recall by answering chapter questions with your notes closed.'
      ],
      plainRecap: 'Test yourself in short sessions spaced a few days apart instead of rereading the whole textbook in one sitting.'
    }
  ],

  dailyLessons: [
    {
      dayOffset: 0,
      course: 'ST102',
      title: 'Reading a Z-Score at a Glance',
      summary: 'Understand how standard deviations place any exam score cleanly on a normal bell curve.',
      english: [
        'A z-score measures how many standard deviations a raw score sits above or below the class mean.',
        '```text\nz = (Score - Mean) / Standard Deviation\n  -1 SD   0 (Mean)   +1 SD   +2 SD\n```',
        'A z-score near 0 is right around average; +2 or higher puts a result near the top 2.5% of a normal distribution.'
      ],
      plainRecap: 'Positive z means above average, negative z means below average, and the number tells you how far in standard steps.'
    },
    {
      dayOffset: -1,
      course: 'PS101',
      title: 'Working Memory vs. Long-Term Storage',
      summary: 'See why chunking keeps your study buffer clear before moving concepts into long-term recall.',
      english: [
        'Working memory holds roughly 4 to 7 meaningful chunks for active problem solving over 15–30 seconds.',
        '```text\nInput --> Working Memory (chunking) --> Long-Term Memory (rehearsal)\n```',
        'Grouping formulas or lists into 3-item themes lets you recall complex topics without overloading focus.'
      ],
      plainRecap: 'Group facts into small meaningful chunks so your mind can store and retrieve them calmly during exams.'
    },
    {
      dayOffset: -2,
      course: 'RM201',
      title: 'Spot Confounding Variables Fast',
      summary: 'Learn the quick two-step check that protects experiments from misleading third factors.',
      english: [
        'A confound is any outside factor that varies alongside your independent variable and skews the outcome.',
        'Ask two questions: Does this outside variable relate to the cause? Could it also drive the effect?',
        'Random assignment balances hidden confounds evenly across control and treatment groups.'
      ],
      plainRecap: 'If another variable moves along with your test factor and affects the result, you have a confound to control.'
    },
    {
      dayOffset: -3,
      course: 'AW104',
      title: 'Three-Sentence Exam Paragraph Frame',
      summary: 'Structure long theory answers cleanly under strict exam time limits.',
      english: [
        'Start sentence 1 with the direct claim or definition, sentence 2 with the mechanism or theory evidence, and sentence 3 with one clear everyday example.',
        'Examiners award marks rapidly when key terms appear in the opening line instead of buried at the end.'
      ],
      plainRecap: 'Claim first, reason second, short real-world example third.'
    },
    {
      dayOffset: -4,
      course: 'EC101',
      title: 'Marginal Thinking in Everyday Choices',
      summary: 'Compare decisions one extra step at a time instead of looking only at sunk totals.',
      english: [
        'Rational decisions compare marginal benefit against marginal cost for the very next unit of time or money spent.',
        'Past sunk costs cannot be recovered and should not trap an extra hour of low-yield revision.'
      ],
      plainRecap: 'Decide based on what the next hour gains you, not on hours already spent.'
    },
    {
      dayOffset: -5,
      course: 'DA204',
      title: 'Mean vs. Median on Skewed Data',
      summary: 'Know when extreme outliers pull the average away from typical cases.',
      english: [
        'One extreme score pulls the arithmetic mean sharply, while the middle median stays steady.',
        'In lab reports with income, reaction time, or outlier readings, report median alongside mean.'
      ],
      plainRecap: 'Use median alongside mean whenever one extreme outlier could distort the typical picture.'
    },
    {
      dayOffset: -6,
      course: 'PS101',
      title: 'Why Retrieval Practice Beats Highlighting',
      summary: 'Swap passive color highlighting for quick closed-book self-checks.',
      english: [
        'Highlighting creates fluency illusions because recognized sentences feel familiar even when unrecallable.',
        'Writing a 3-bullet summary from a blank page forces neural retrieval and exposes weak links early.'
      ],
      plainRecap: 'Close the book and recall three points aloud before checking your notes.'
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
        { id: 'lib-st102', code: 'ST102', title: 'Applied Statistics Study Guide & Z-Score Sheet', kind: 'Study Guide', summary: 'Step-by-step guide to normal distributions, z-scores, 95% confidence intervals, and one-sample t-tests. Includes three worked exam problems and a checklist for avoiding common rounding errors.' },
        { id: 'lib-ps101', code: 'PS101', title: 'Cognitive Psychology Memory & Recall Notes', kind: 'Lecture Notes', summary: 'Covers working memory capacity, long-term encoding, retrieval cues, and why spaced repetition with active recall beats passive rereading.' },
        { id: 'lib-ec101', code: 'EC101', title: 'Microeconomics Trade-offs & Demand Curves', kind: 'Summary PDF', summary: 'Concise definitions and everyday examples of scarcity, opportunity cost, marginal utility, elasticity, and market equilibrium.' },
        { id: 'lib-aw104', code: 'AW104', title: 'Academic Writing Structure & Citation Rubric', kind: 'Exam Rubric', summary: 'How to frame a clear thesis statement, organize evidence paragraphs, avoid filler prose, and format APA citations accurately under exam timing.' }
      ]
    },
    {
      id: 'lib-year-2',
      title: 'Year 2 Study Materials',
      items: [
        { id: 'lib-rm201', code: 'RM201', title: 'Experimental Design & Correlation vs. Causation', kind: 'Study Guide', summary: 'Explains independent and dependent variables, random assignment, confounding variables, internal vs. external validity, and ethics review checklists.' },
        { id: 'lib-da204', code: 'DA204', title: 'Data Analysis Practical Lab Walkthrough', kind: 'Lab Manual', summary: 'Checklist for cleaning tabular datasets, checking missing values, choosing clear summary charts, and writing plain-English findings.' }
      ]
    }
  ],

  notifications: [
    { id: 'n-1', level: 'urgent', title: 'ST102 Problem Set 2 due on 18 Dec', detail: 'Covers Chapters 4 and 5. Review the worked z-score sheet in Library before uploading.' },
    { id: 'n-2', level: 'info', title: 'Winter exam registration closes 28 Dec', detail: 'Check your course codes and download your exam pass once confirmed.' }
  ]
};
