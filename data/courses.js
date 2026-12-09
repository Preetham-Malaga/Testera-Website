/*
 * Testera course books.
 *
 * Each course becomes one book in the hero carousel, one option in the sign-up
 * form, and one open-book page. Edit the list below to add, remove or change
 * courses. See README.md for what each field means.
 *
 * If API_URL is set in js/config.js, the site loads courses from
 * API_URL + "/public/exams" instead, and uses this list only as a fallback.
 */
window.TESTERA_COURSES = [
  {
    id: 'jee',
    category: 'Engineering',
    name: 'JEE Main',
    color: '#8A3A14',
    icon: 'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1',
    about: 'The national engineering entrance, practised in the same computer-based format the real exam uses.',
    subjects: ['Physics', 'Chemistry', 'Mathematics']
  },
  {
    id: 'neet',
    category: 'Medical',
    name: 'NEET UG',
    color: '#0D5A4E',
    icon: 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z M6.5 11.5h3l1.5-2.5 2.5 5 1.5-2.5h2.5',
    about: 'The national entrance for MBBS, BDS and allied medical courses — full syllabus and chapter-wise practice.',
    subjects: ['Physics', 'Chemistry', 'Botany', 'Zoology']
  },
  {
    id: 'upsc',
    category: 'Civil Services',
    name: 'UPSC CSE',
    color: '#6C1A27',
    icon: 'M3 9l9-5.5L21 9 M4 9h16 M6 9v9 M10 9v9 M14 9v9 M18 9v9 M3.5 18h17 M2.5 21h19',
    about: 'Prelims practice for the Civil Services Examination, in the latest pattern.',
    subjects: ['General Studies I', 'CSAT']
  },
  {
    id: 'ssc',
    category: 'Government Jobs',
    name: 'SSC CGL',
    color: '#1D4A2B',
    icon: 'M3.5 8h17v12h-17z M9 8V5h6v3 M3.5 13h17 M11 12h2v2h-2z',
    about: 'Tier 1 and Tier 2 practice for the Combined Graduate Level examination.',
    subjects: ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness']
  },
  {
    id: 'bank',
    category: 'Banking',
    name: 'Bank PO',
    color: '#153D7A',
    icon: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M8.5 7.5h7 M8.5 10.5h7 M10 7.5c3.2 0 3.2 3 0 3l4.5 6',
    about: 'Prelims and mains practice for IBPS PO and SBI PO, with sectional timing.',
    subjects: ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness']
  },
  {
    id: 'cat',
    category: 'Management',
    name: 'CAT',
    color: '#4A1F5E',
    icon: 'M3.5 20.5h17 M5 16.5l4.5-4.5 3.5 3.5 6-7 M15.5 8.5h3.5v3.5',
    about: 'Sectional and full-length mocks for the Common Admission Test.',
    subjects: ['VARC', 'DILR', 'Quantitative Ability']
  }
];
