// Customize this single file to adapt Education Companion for any degree, diploma, or self-study plan.
export const COURSE_DATA = {
  programTitle: 'B.S. Interdisciplinary Studies',
  subtitle: 'Sample 2-year degree layout (edit course-data.js for your own courses)',
  updatedLabel: 'Updated Dec 2026',
  totalCreditsTarget: 48,

  suggestedQuestions: [
    'What is the difference between correlation and causation in research methods?',
    'When is my Statistics assignment due and what chapters does it cover?',
    'Explain opportunity cost with an everyday student example.',
    'How does spaced repetition improve long-term memory recall?'
  ],

  knowledgeBase: [
    {
      keywords: ['correlation', 'causation', 'research', 'experiment', 'confound', 'variable'],
      title: 'Correlation vs. Causation in Research Methods',
      source: 'RM201 Study Guide: Experimental Design (Ch. 3)',
      answer: [
        'Correlation means two measurements move together in a predictable pattern. Causation means a change in one variable directly produces a change in the other.',
        'Three conditions are needed before claiming causation: the cause must happen before the effect (temporal precedence), the two variables must covary, and plausible alternative explanations (confounding variables) must be ruled out.',
        'Randomized controlled experiments are the clearest way to establish causation because random assignment balances unseen confounders across groups.'
      ],
      plainRecap: 'Seeing two things happen together does not prove one caused the other. To show cause and effect, test whether changing one reliably changes the other while ruling out outside factors.'
    },
    {
      keywords: ['statistics', 'stat', 'assignment', 'due', 'deadline', 'chapter', 'st102'],
      title: 'ST102 Statistics Assignment Schedule & Scope',
      source: 'Tasks Tracker + ST102 Problem Set Rubric',
      answer: [
        'Your ST102 Applied Statistics Problem Set 2 is due on 18 December. It counts toward 4 credits in Year 1.',
        'The rubric covers Chapters 4 and 5: normal distributions, z-scores, confidence intervals, and one-sample hypothesis testing.',
        'Open the ST102 Study Guide in Library to review the worked z-score table and step-by-step formula sheet before submitting.'
      ],
      plainRecap: 'Statistics Problem Set 2 is due 18 December and covers Chapters 4 and 5 (z-scores, confidence intervals, and hypothesis tests).'
    },
    {
      keywords: ['opportunity cost', 'economics', 'microeconomics', 'tradeoff', 'ec101', 'choice'],
      title: 'Opportunity Cost in Microeconomics',
      source: 'EC101 Lecture Summary: Scarcity & Trade-offs (Unit 1)',
      answer: [
        'Opportunity cost is the value of the next best alternative you give up whenever you make a choice with limited time or money.',
        'Everyday student example: if you spend 3 hours on a Saturday evening working a part-time shift for $45 instead of revising for Monday\'s exam, the opportunity cost of that $45 is the study progress you gave up.',
        'In exams, always name the single next best alternative rather than listing every possible option.'
      ],
      plainRecap: 'Every choice has a hidden price tag: the best other option you had to skip to do it.'
    },
    {
      keywords: ['spaced repetition', 'memory', 'recall', 'forgetting', 'cognitive', 'ps101', 'study'],
      title: 'Spaced Repetition & Active Recall',
      source: 'PS101 Cognitive Psychology Notes (Unit 4)',
      answer: [
        'Spaced repetition schedules review sessions at widening intervals (for example Day 1, Day 3, Day 7, and Day 21) right before you are about to forget the material.',
        'Combining spacing with active recall, where you close the book and try to explain the concept from memory, builds stronger retrieval pathways than rereading or highlighting.',
        'For exam preparation, write 5 short recall questions after each chapter and test yourself across three separate days.'
      ],
      plainRecap: 'Short reviews spread over several days beat one long cram session, especially when you test yourself without looking at the page.'
    },
    {
      keywords: ['exam', 'schedule', 'date', 'registration', 'timeline', 'semester'],
      title: 'Upcoming Exam & Registration Dates',
      source: 'Academic Calendar & Degree Timeline',
      answer: [
        'Two key dates are coming up in your Tasks timeline: ST102 Problem Set 2 is due on 18 December, and Winter Term Exam Registration closes on 28 December.',
        'Semester 2 theory exams run from 12 January to 22 January, followed by the RM201 Research Proposal presentation on 5 February.',
        'Tap Tasks and then Timeline to see every milestone in chronological order.'
      ],
      plainRecap: 'Focus on the 18 December Statistics deadline first, confirm exam registration before 28 December, and plan revision for the mid-January exam window.'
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

  taskYears: [
    {
      id: 'year-1',
      title: 'Year 1: Foundations',
      subtitle: 'Core theory, statistics, and academic writing',
      items: [
        {
          id: 't-ps101',
          code: 'PS101',
          title: 'Cognitive Psychology Theory Exam',
          category: 'Exam',
          credits: 6,
          due: 'Completed Oct 2026',
          status: 'completed',
          libraryId: 'lib-ps101'
        },
        {
          id: 't-ec101',
          code: 'EC101',
          title: 'Microeconomics Case Study Essay',
          category: 'Assignment',
          credits: 6,
          due: 'Completed Nov 2026',
          status: 'completed',
          libraryId: 'lib-ec101'
        },
        {
          id: 't-st102',
          code: 'ST102',
          title: 'Applied Statistics Problem Set 2',
          category: 'Assignment',
          credits: 6,
          due: 'Due 18 Dec 2026',
          status: 'pending',
          libraryId: 'lib-st102'
        },
        {
          id: 't-aw104',
          code: 'AW104',
          title: 'Academic Writing Term Exam',
          category: 'Exam',
          credits: 6,
          due: 'Scheduled 14 Jan 2027',
          status: 'scheduled',
          libraryId: 'lib-aw104'
        }
      ]
    },
    {
      id: 'year-2',
      title: 'Year 2: Research & Analysis',
      subtitle: 'Research design, data analysis, and capstone',
      items: [
        {
          id: 't-rm201',
          code: 'RM201',
          title: 'Research Methods Proposal & Ethics Form',
          category: 'Project',
          credits: 8,
          due: 'Due 05 Feb 2027',
          status: 'pending',
          libraryId: 'lib-rm201'
        },
        {
          id: 't-da204',
          code: 'DA204',
          title: 'Data Analysis Practical Lab',
          category: 'Practical',
          credits: 8,
          due: 'Scheduled 19 Feb 2027',
          status: 'scheduled',
          libraryId: 'lib-da204'
        },
        {
          id: 't-cp210',
          code: 'CP210',
          title: 'Semester Capstone Viva & Report',
          category: 'Project',
          credits: 8,
          due: 'Scheduled Apr 2027',
          status: 'scheduled',
          libraryId: 'lib-rm201'
        }
      ]
    }
  ],

  timeline: [
    { date: '18 Dec 2026', title: 'ST102 Applied Statistics Problem Set 2', detail: 'Submit Chapters 4–5 worked solutions online', status: 'pending', taskId: 't-st102' },
    { date: '28 Dec 2026', title: 'Winter Term Exam Registration Closes', detail: 'Confirm exam center and download hall ticket', status: 'pending' },
    { date: '14 Jan 2027', title: 'AW104 Academic Writing Term Exam', detail: '3-hour written exam, Hall B', status: 'scheduled', taskId: 't-aw104' },
    { date: '05 Feb 2027', title: 'RM201 Research Proposal Submission', detail: 'Submit 4-page research design and survey checklist', status: 'pending', taskId: 't-rm201' },
    { date: '19 Feb 2027', title: 'DA204 Data Analysis Practical Lab', detail: 'In-person lab assessment with summary charts', status: 'scheduled', taskId: 't-da204' },
    { date: '12 Nov 2026', title: 'EC101 Microeconomics Essay Submitted', detail: 'Graded and recorded (6 credits earned)', status: 'completed', taskId: 't-ec101' },
    { date: '18 Oct 2026', title: 'PS101 Cognitive Psychology Exam Passed', detail: 'Final grade posted (6 credits earned)', status: 'completed', taskId: 't-ps101' }
  ],

  libraryGroups: [
    {
      id: 'lib-year-1',
      title: 'Year 1 Study Materials',
      items: [
        {
          id: 'lib-st102',
          code: 'ST102',
          title: 'Applied Statistics Study Guide & Z-Score Sheet',
          kind: 'Study Guide',
          summary: 'Step-by-step guide to normal distributions, z-scores, 95% confidence intervals, and one-sample t-tests. Includes three worked exam problems and a checklist for avoiding common rounding errors.'
        },
        {
          id: 'lib-ps101',
          code: 'PS101',
          title: 'Cognitive Psychology Memory & Recall Notes',
          kind: 'Lecture Notes',
          summary: 'Covers working memory capacity, long-term encoding, retrieval cues, and why spaced repetition with active recall beats passive rereading.'
        },
        {
          id: 'lib-ec101',
          code: 'EC101',
          title: 'Microeconomics Trade-offs & Demand Curves',
          kind: 'Summary PDF',
          summary: 'Concise definitions and everyday examples of scarcity, opportunity cost, marginal utility, elasticity, and market equilibrium.'
        },
        {
          id: 'lib-aw104',
          code: 'AW104',
          title: 'Academic Writing Structure & Citation Rubric',
          kind: 'Exam Rubric',
          summary: 'How to frame a clear thesis statement, organize evidence paragraphs, avoid filler prose, and format APA citations accurately under exam timing.'
        }
      ]
    },
    {
      id: 'lib-year-2',
      title: 'Year 2 Study Materials',
      items: [
        {
          id: 'lib-rm201',
          code: 'RM201',
          title: 'Experimental Design & Correlation vs. Causation',
          kind: 'Study Guide',
          summary: 'Explains independent and dependent variables, random assignment, confounding variables, internal vs. external validity, and ethics review checklists.'
        },
        {
          id: 'lib-da204',
          code: 'DA204',
          title: 'Data Analysis Practical Lab Walkthrough',
          kind: 'Lab Manual',
          summary: 'Checklist for cleaning tabular datasets, checking missing values, choosing clear summary charts, and writing plain-English findings.'
        }
      ]
    }
  ],

  notifications: [
    {
      id: 'n-1',
      level: 'urgent',
      title: 'ST102 Problem Set 2 due on 18 Dec',
      detail: 'Covers Chapters 4 and 5. Review the worked z-score sheet in Library before uploading.'
    },
    {
      id: 'n-2',
      level: 'info',
      title: 'Winter exam registration closes 28 Dec',
      detail: 'Check your course codes and download your exam pass once confirmed.'
    },
    {
      id: 'n-3',
      level: 'success',
      title: 'EC101 essay graded (6 credits)',
      detail: 'Year 1 credit total updated to 12 of 48 credits completed.'
    }
  ]
};
