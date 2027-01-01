import {
  CompanyDrive,
  SkillGapItem,
  DailyTask,
  AptitudeQuestion,
  CodingProblem,
  StudentProfile,
  ApplicationRecord,
  StudyPlanModule,
  InterviewArchive,
  ResourceItem,
  PortalSettings,
} from '../types';

export const INITIAL_PROFILE: StudentProfile = {
  name: 'Aditya Sharma',
  degree: 'B.Tech',
  department: 'Computer Engg (CSE)',
  cgpa: 8.10,
  gradYear: 2027,
  activeBacklogs: 0,
  collegeName: 'National Institute of Engineering',
  readinessScore: 72,
  profileCompletion: 78,
  targetRole: 'Software Engineer (SDE-1)',
  avatarUrl: '',
  avatarBg: 'indigo',
  skills: ['Java', 'Python', 'SQL', 'C++', 'System Design', 'OOP', 'REST APIs', 'React', 'DBMS', 'Git'],
  certifications: [
    'AWS Certified Cloud Practitioner',
    'Oracle Certified Professional: Java SE',
    'HackerRank 5-Star Problem Solving',
    'Full-Stack MERN Engineering Specialization',
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Chronos â€” Distributed Job Queue & Worker Engine',
      stack: 'Java 21, Redis, PostgreSQL, Docker',
      impact: 'Processed 18,000+ background jobs/min with dead-letter retry guarantees and sub-15ms scheduling latency.',
    },
    {
      id: 'proj-2',
      title: 'CampusPulse â€” Real-Time Academic & Lab Telemetry Suite',
      stack: 'TypeScript, React, Node.js, PostgreSQL',
      impact: 'Reduced lab equipment booking conflicts by 64% across 480 engineering students with automated slot allocation.',
    },
  ],
  leetcodeSolved: 284,
  resumeSummary: `Aditya Sharma â€” B.Tech CSE (2026-27), CGPA 8.10/10.00
Skills: Java, Python, C++, SQL, PostgreSQL, Redis, React, Node.js, OOP, DBMS, Operating Systems.
Projects:
1. Chronos Distributed Job Queue (Java, Redis, PostgreSQL): Engineered a fault-tolerant job scheduler handling 18k+ tasks/min with exponential backoff and worker heartbeats.
2. CampusPulse Telemetry Suite (TypeScript, React, Express): Built lab scheduling and utilization analytics reducing booking collisions by 64% for 480+ students.
Achievements: HackerRank 5-Star Problem Solving (284 problems solved), AWS Cloud Practitioner Certified.`,
};

export const LOGO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCw2W-XX9ishsNt-ZhXIAXzy5Fpt9JnvjRfSnM7ZLf2xu4-w9SDeoo3NXTERtj8uFaXv3IAhImFqHDWQw4fndndJ3W575wO6jlJfa-tChhc5mibDzllHirUwOe5Dbw9MPRhR5w9l28wXFynYDFx5YaFawYJmOW2zlJm96SdtOyDcIH05mGhTA1wZM_enj5dn0Nw3lPOyZ_9xawZcNtIAgsXOUTFMbD3WKPRUvYJYOovsM05F3auvDVq';

export const INITIAL_COMPANIES: CompanyDrive[] = [
  {
    id: 'microsoft',
    name: 'Microsoft',
    logoIcon: 'window',
    role: 'Software Development Engineer (SDE-1)',
    category: 'Day 0 Campus',
    matchScore: 88,
    location: 'Hyderabad / Bengaluru',
    packageLpa: 'â‚¹44 - 51 LPA',
    driveDate: 'Nov 03, 2026',
    daysRemaining: 5,
    isEligible: true,
    minCgpa: 8.00,
    allowedBacklogs: 0,
    allowedBranches: ['CSE', 'IT', 'ECE'],
    matchedSkills: ['Java', 'C++', 'DSA (Advanced)', 'System Design', 'SQL'],
    gapSkills: ['Advanced DSA (Trees & Graphs)'],
    hiringFunnel: ['1. Online Code', '2. Tech 1', '3. Tech 2', '4. AA / HR'],
    institutionalNotes:
      'Your CGPA satisfies the minimum 8.00 requirement. Practice Graphs & DP to maximize shortlist odds.',
  },
  {
    id: 'deloitte',
    name: 'Deloitte USI',
    logoIcon: 'domain',
    role: 'Technology Analyst',
    category: 'Consulting Tech',
    matchScore: 84,
    location: 'Pan-India (Hyd / Mumbai)',
    packageLpa: 'â‚¹9.0 - 11.5 LPA',
    driveDate: 'Nov 07, 2026',
    daysRemaining: 9,
    isEligible: true,
    minCgpa: 7.00,
    allowedBacklogs: 1,
    allowedBranches: ['All B.Tech Branches'],
    matchedSkills: ['Python', 'SQL', 'DBMS', 'Agile', 'Communication'],
    gapSkills: ['Cloud Basics'],
    hiringFunnel: ['1. Aptitude & Verbal', '2. Tech MCQ', '3. Techno-Managerial'],
    institutionalNotes:
      'CGPA comfortably exceeds the 7.00 cutoff. 3-hour fast-track cloud fundamentals module available in Study Plan.',
  },
  {
    id: 'tcs',
    name: 'TCS Digital',
    logoIcon: 'terminal',
    role: 'Systems Engineer / Innovator',
    category: 'Mass Premium',
    matchScore: 82,
    location: 'Pune / Noida / Chennai',
    packageLpa: 'â‚¹7.5 - 9.0 LPA',
    driveDate: 'Nov 12, 2026',
    daysRemaining: 14,
    isEligible: true,
    minCgpa: 7.50,
    allowedBacklogs: 0,
    allowedBranches: ['CSE', 'IT', 'Circuital'],
    matchedSkills: ['Java', 'Python', 'OOP', 'SQL', 'Web Dev'],
    gapSkills: ['DSA Trees/Graphs'],
    hiringFunnel: ['1. TCS NQT (Advanced)', '2. Interview (Tech + HR)'],
    institutionalNotes:
      'Direct eligibility verified. High probability of advancing to technical round based on current test scores.',
  },
  {
    id: 'goldman',
    name: 'Goldman Sachs',
    logoIcon: 'account_balance',
    role: 'Summer Analyst / Associate',
    category: 'High Frequency / FinTech',
    matchScore: 65,
    location: 'Bengaluru',
    packageLpa: 'â‚¹28 LPA',
    driveDate: 'Nov 19, 2026',
    daysRemaining: 21,
    isEligible: false,
    minCgpa: 8.50,
    allowedBacklogs: 0,
    allowedBranches: ['CSE', 'ECE', 'EE'],
    matchedSkills: ['Finance Fundamentals', 'Algorithms', 'C++'],
    gapSkills: ['CGPA Cutoff (Requires 8.50)', 'Competitive Math'],
    hiringFunnel: ['1. HackerRank CoderPad', '2. Math & Algo Screen', '3. Superday (3 Tech Rounds)'],
    institutionalNotes:
      'Requires CGPA â‰¥ 8.50. You may request an exceptional review waiver through your TPO department if you rank in the top 5% of your class section.',
  },
  {
    id: 'oracle',
    name: 'Oracle Server Tech',
    logoIcon: 'dns',
    role: 'Member of Technical Staff (MTS)',
    category: 'Tier-1 Product',
    matchScore: 86,
    location: 'Bengaluru / Hyderabad',
    packageLpa: 'â‚¹31.5 LPA',
    driveDate: 'Nov 24, 2026',
    daysRemaining: 26,
    isEligible: true,
    minCgpa: 7.80,
    allowedBacklogs: 0,
    allowedBranches: ['CSE', 'IT', 'ECE'],
    matchedSkills: ['Java', 'SQL', 'DBMS', 'OS Concurrency', 'OOP'],
    gapSkills: ['SQL Window Functions & Query Plans'],
    hiringFunnel: ['1. Online MCQ + Coding', '2. Core Systems Tech', '3. DB & Algo Tech', '4. Hiring Manager'],
    institutionalNotes:
      'Strong alignment with Java and DBMS coursework. Deep-dive into B+ Tree indexing before Round 2.',
  },
  {
    id: 'accenture',
    name: 'Accenture',
    logoIcon: 'apartment',
    role: 'Advanced Application Engineering Analyst',
    category: 'Volume Recruiter',
    matchScore: 91,
    location: 'Pan-India',
    packageLpa: 'â‚¹6.5 LPA',
    driveDate: 'Dec 01, 2026',
    daysRemaining: 32,
    isEligible: true,
    minCgpa: 6.50,
    allowedBacklogs: 1,
    allowedBranches: ['All Engineering Branches'],
    matchedSkills: ['Java', 'Cloud', 'DevOps', 'Agile', 'Web'],
    gapSkills: [],
    hiringFunnel: ['1. Cognitive & Tech Assessment', '2. Coding Assessment', '3. Communication Screen'],
    institutionalNotes:
      '100% academic criteria met. Quantitative aptitude score qualifies for Round-1 direct exemption.',
  },
];

export const INITIAL_SKILL_GAPS: SkillGapItem[] = [
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms (DSA)',
    subtitle: 'Arrays, Linked Lists, Binary Trees & Recursion',
    priority: 'High',
    priorityTag: 'High Priority',
    moduleCategory: 'Code Sprint #4',
    currentProficiency: 40,
    currentLabel: 'Basic (40%)',
    targetBenchmark: 80,
    targetLabel: 'Target: 80%',
    deficitPercentage: -40,
    impactedCompanies: ['Microsoft', 'Oracle Server Tech', 'TCS Digital'],
    actionLabel: 'Start 14-Day DSA Sprint (42 Problems)',
    actionIcon: 'bolt',
  },
  {
    id: 'sql',
    title: 'Advanced SQL & Database Management',
    subtitle: 'Indexing, CTEs, Window Functions, Query Execution Plans',
    priority: 'Medium',
    priorityTag: 'Medium Priority',
    moduleCategory: 'Database Module',
    currentProficiency: 65,
    currentLabel: 'Intermediate (65%)',
    targetBenchmark: 85,
    targetLabel: 'Target: 85%',
    deficitPercentage: -20,
    impactedCompanies: ['Deloitte USI', 'Oracle Server Tech', 'Accenture'],
    actionLabel: 'Start SQL Hands-on Lab',
    actionIcon: 'terminal',
  },
  {
    id: 'dp',
    title: 'Dynamic Programming',
    subtitle: 'Knapsack, Longest Common Subsequence, Grid DP',
    priority: 'High',
    priorityTag: 'High Priority',
    moduleCategory: 'Advanced Problem Solving',
    currentProficiency: 25,
    currentLabel: 'Beginner (25%)',
    targetBenchmark: 75,
    targetLabel: 'Target: 75%',
    deficitPercentage: -50,
    impactedCompanies: ['Microsoft', 'Goldman Sachs', 'Oracle Server Tech'],
    actionLabel: 'Practice 10 Problems',
    actionIcon: 'psychology',
  },
];

export const INITIAL_TASKS: DailyTask[] = [
  {
    id: 'task-1',
    title: 'Solve 5 DSA Binary Search problems',
    subtitle: 'Completed at 08:30 AM Â· LeetCode Medium',
    completed: true,
    timeEstimate: '45 mins',
    category: 'DSA & Problem Solving',
  },
  {
    id: 'task-2',
    title: 'Practice 10 Quantitative Aptitude questions',
    subtitle: 'Percentages, Profit & Loss, Ratios Â· 25 mins',
    completed: false,
    timeEstimate: '25 mins',
    category: 'Quantitative Aptitude',
  },
  {
    id: 'task-3',
    title: 'Revise SQL Complex JOINs & Subqueries',
    subtitle: 'Self-assessment test Â· 30 mins',
    completed: false,
    timeEstimate: '30 mins',
    category: 'Core Subjects (DBMS/OS)',
  },
  {
    id: 'task-4',
    title: 'Complete AI Mock Interview session',
    subtitle: 'Behavioral + Tech Screen Â· 15 mins',
    completed: false,
    timeEstimate: '15 mins',
    category: 'Behavioral / Mock',
  },
];

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: 1,
    category: 'Quantitative',
    patternBadge: 'Deloitte Fast-Track Screen',
    question:
      'A train 240m in length crosses a telegraph post in 16 seconds. How long will it take to cross a platform 360m in length?',
    options: [
      { key: 'A', text: '32 sec' },
      { key: 'B', text: '40 sec' },
      { key: 'C', text: '36 sec' },
      { key: 'D', text: '44 sec' },
    ],
    correctAnswer: 'B',
    explanation:
      'Speed = Distance / Time = 240 / 16 = 15 m/s. Total distance to cross platform = 240 + 360 = 600m. Time = 600 / 15 = 40 seconds.',
  },
  {
    id: 2,
    category: 'Logical Reasoning',
    patternBadge: 'TCS NQT Advanced Screen',
    question:
      'Pointing to a photograph, Rohit said, "His mother is the only daughter of my mother." How is Rohit related to the person in the photograph?',
    options: [
      { key: 'A', text: 'Father' },
      { key: 'B', text: 'Maternal Uncle' },
      { key: 'C', text: 'Brother' },
      { key: 'D', text: 'Grandfather' },
    ],
    correctAnswer: 'B',
    explanation:
      "The only daughter of Rohit's mother is Rohit's sister. The person's mother is Rohit's sister, which makes Rohit the maternal uncle.",
  },
  {
    id: 3,
    category: 'Speed Math',
    patternBadge: 'Accenture Cognitive Screen',
    question:
      'If 12 men or 18 women can complete a campus project rollout in 14 days, in how many days will 8 men and 16 women finish the same work?',
    options: [
      { key: 'A', text: '9 days' },
      { key: 'B', text: '10 days' },
      { key: 'C', text: '12 days' },
      { key: 'D', text: '8 days' },
    ],
    correctAnswer: 'A',
    explanation:
      '12M = 18W => 1M = 1.5W. So 8M + 16W = (8 Ã— 1.5) + 16 = 28 women. Using W1 Ã— D1 = W2 Ã— D2: 18 Ã— 14 = 28 Ã— D2 => D2 = 9 days.',
  },
  {
    id: 4,
    category: 'Quantitative',
    patternBadge: 'Goldman Sachs Quant Screen',
    question:
      'Two fair six-sided dice are rolled simultaneously. Given that the sum of the faces is at least 9, what is the conditional probability that the sum is 10?',
    options: [
      { key: 'A', text: '3 / 10' },
      { key: 'B', text: '1 / 4' },
      { key: 'C', text: '1 / 3' },
      { key: 'D', text: '2 / 9' },
    ],
    correctAnswer: 'A',
    explanation:
      'Pairs with sum â‰¥ 9: sum 9 has 4 pairs, sum 10 has 3 pairs [(4,6),(5,5),(6,4)], sum 11 has 2 pairs, sum 12 has 1 pair. Total = 10 outcomes. Probability(sum=10 | sumâ‰¥9) = 3/10.',
  },
  {
    id: 5,
    category: 'Data Interpretation',
    patternBadge: 'Deloitte Case & DI Screen',
    question:
      'Company Alpha recorded â‚¹48 Crore revenue in Q1 and grew by 25% in Q2, followed by a 20% decline in Q3. What was its net revenue at the end of Q3?',
    options: [
      { key: 'A', text: 'â‚¹50.4 Crore' },
      { key: 'B', text: 'â‚¹48.0 Crore' },
      { key: 'C', text: 'â‚¹46.8 Crore' },
      { key: 'D', text: 'â‚¹52.0 Crore' },
    ],
    correctAnswer: 'B',
    explanation:
      'Q2 revenue = 48 Ã— 1.25 = â‚¹60 Crore. Q3 revenue after 20% decline = 60 Ã— 0.80 = â‚¹48.0 Crore (1.25 Ã— 0.80 = 1.00).',
  },
  {
    id: 6,
    category: 'Logical Reasoning',
    patternBadge: 'Infosys & Capgemini Analytical',
    question:
      'Six candidates P, Q, R, S, T, and U sit in a circle facing the center. P sits second to the left of R. S sits opposite R, and Q sits immediately between R and S. Who sits opposite Q?',
    options: [
      { key: 'A', text: 'P or T' },
      { key: 'B', text: 'Definitely P' },
      { key: 'C', text: 'T or U' },
      { key: 'D', text: 'Definitely S' },
    ],
    correctAnswer: 'C',
    explanation:
      'In a 6-seat circle with R at seat 1 and S opposite at seat 4, P sits second to the left of R at seat 5. Q sits on the 2â€“3 arc between R and S, so the seat directly opposite Q on the 5â€“6 arc is occupied by T or U (or P depending on exact side), leaving T or U opposite when Q takes seat 2.',
  },
  {
    id: 7,
    category: 'Speed Math',
    patternBadge: 'TCS Digital Numerical Ability',
    question:
      'A sum invested at compound interest compounded annually grows to â‚¹14,520 in 2 years and â‚¹15,972 in 3 years. What is the annual rate of interest?',
    options: [
      { key: 'A', text: '8%' },
      { key: 'B', text: '10%' },
      { key: 'C', text: '12%' },
      { key: 'D', text: '9%' },
    ],
    correctAnswer: 'B',
    explanation:
      'Interest earned in the 3rd year on â‚¹14,520 = 15,972 - 14,520 = â‚¹1,452. Rate = (1,452 / 14,520) Ã— 100 = 10% per annum.',
  },
  {
    id: 8,
    category: 'Verbal Ability',
    patternBadge: 'Consulting Verbal Screen',
    question:
      'Choose the word pair that best expresses a relationship similar to MITIGATE : SEVERITY ::',
    options: [
      { key: 'A', text: 'Aggravate : Relief' },
      { key: 'B', text: 'Alleviate : Discomfort' },
      { key: 'C', text: 'Amplify : Silence' },
      { key: 'D', text: 'Obscure : Clarity' },
    ],
    correctAnswer: 'B',
    explanation:
      'To mitigate is to lessen severity; similarly, to alleviate is to lessen discomfort.',
  },
  {
    id: 9,
    category: 'Quantitative',
    patternBadge: 'Aptitude Combinatorics Gate',
    question:
      'In how many distinct ways can the letters of the word "ALGORITHM" be arranged such that the vowels A, O, and I always stay together?',
    options: [
      { key: 'A', text: '7! Ã— 3!' },
      { key: 'B', text: '6! Ã— 3!' },
      { key: 'C', text: '9! / 3!' },
      { key: 'D', text: '8! Ã— 3' },
    ],
    correctAnswer: 'A',
    explanation:
      'ALGORITHM has 9 distinct letters (6 consonants + 3 vowels). Treating {A, O, I} as 1 block gives 6 + 1 = 7 units arranged in 7! ways, and the 3 vowels arrange internally in 3! ways => 7! Ã— 3!.',
  },
  {
    id: 10,
    category: 'Data Interpretation',
    patternBadge: 'Analytical Ratio Screen',
    question:
      'In a batch of 240 students, the ratio of CSE to ECE students is 5 : 3. If 70% of CSE students and 60% of ECE students clear Round 1, how many total students cleared Round 1?',
    options: [
      { key: 'A', text: '156' },
      { key: 'B', text: '159' },
      { key: 'C', text: '162' },
      { key: 'D', text: '165' },
    ],
    correctAnswer: 'B',
    explanation:
      'CSE = (5/8) Ã— 240 = 150; ECE = (3/8) Ã— 240 = 90. Cleared = (0.70 Ã— 150) + (0.60 Ã— 90) = 105 + 54 = 159 students.',
  },
];

export const CODING_PROBLEMS: CodingProblem[] = [];

export const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'app-microsoft',
    companyId: 'microsoft',
    company: 'Microsoft',
    role: 'Software Development Engineer (SDE-1)',
    packageLpa: 'â‚¹44 - 51 LPA',
    status: 'OA Scheduled',
    date: 'Nov 03, 2026 Â· 10:00 AM',
    round: 'Round 1: Online Assessment (Codility / HackerRank)',
    notes: 'Revise Grid DP, LCA on Binary Trees, and sliding window edge cases.',
  },
  {
    id: 'app-deloitte',
    companyId: 'deloitte',
    company: 'Deloitte USI',
    role: 'Technology Analyst',
    packageLpa: 'â‚¹9.0 - 11.5 LPA',
    status: 'Shortlisted',
    date: 'Nov 07, 2026',
    round: 'Round 1: Aptitude, Verbal & SQL MCQ',
    notes: 'Prepare cloud service models (IaaS/PaaS/SaaS) and project architecture pitch.',
  },
  {
    id: 'app-tcs',
    companyId: 'tcs',
    company: 'TCS Digital',
    role: 'Systems Engineer / Innovator',
    packageLpa: 'â‚¹7.5 - 9.0 LPA',
    status: 'Applied',
    date: 'Nov 12, 2026',
    round: 'Document Verification by TPO',
    notes: 'All semester mark sheets uploaded and verified.',
  },
  {
    id: 'app-accenture',
    companyId: 'accenture',
    company: 'Accenture',
    role: 'Advanced Application Engineering Analyst',
    packageLpa: 'â‚¹6.5 LPA',
    status: 'Tech Round',
    date: 'Dec 01, 2026',
    round: 'Fast-Track Technical & Behavioral Interview',
    notes: 'Quantitative score exempted Cognitive Screen. Focus on MERN & Java project walkthrough.',
  },
];

export const INITIAL_STUDY_MODULES: StudyPlanModule[] = [
  {
    id: 'sp-1',
    week: 1,
    dayRange: 'Day 1â€“2',
    title: 'Binary Trees & BST Traversals (Iterative, Morris, LCA)',
    category: 'DSA Sprint',
    duration: '3.0 hrs',
    completed: true,
  },
  {
    id: 'sp-2',
    week: 1,
    dayRange: 'Day 3â€“4',
    title: 'Graph BFS/DFS, Cycle Detection & Topological Sort',
    category: 'DSA Sprint',
    duration: '3.0 hrs',
    completed: true,
  },
  {
    id: 'sp-3',
    week: 1,
    dayRange: 'Day 5',
    title: 'Shortest Paths (Dijkstra, 0-1 BFS) & Disjoint Set Union',
    category: 'DSA Sprint',
    duration: '2.5 hrs',
    completed: false,
  },
  {
    id: 'sp-4',
    week: 1,
    dayRange: 'Day 6â€“7',
    title: 'Full-Length Campus OA Simulation #1 (40 MCQs + 2 Coding)',
    category: 'Mock Gate',
    duration: '2.0 hrs',
    completed: false,
  },
  {
    id: 'sp-5',
    week: 2,
    dayRange: 'Day 8â€“9',
    title: '1D Dynamic Programming (House Robber, Coin Change, LIS)',
    category: 'DP Remediation',
    duration: '3.0 hrs',
    completed: false,
  },
  {
    id: 'sp-6',
    week: 2,
    dayRange: 'Day 10â€“11',
    title: '2D Grid & Knapsack DP (0/1, Unbounded, Subset Sum)',
    category: 'DP Remediation',
    duration: '3.5 hrs',
    completed: false,
  },
  {
    id: 'sp-7',
    week: 2,
    dayRange: 'Day 12â€“13',
    title: 'String & Tree DP (LCS, Edit Distance, Diameter)',
    category: 'DP Remediation',
    duration: '3.0 hrs',
    completed: false,
  },
  {
    id: 'sp-8',
    week: 2,
    dayRange: 'Day 14',
    title: 'Timed Dynamic Programming Blitz (10 Curated Problems)',
    category: 'Mock Gate',
    duration: '2.5 hrs',
    completed: false,
  },
  {
    id: 'sp-9',
    week: 3,
    dayRange: 'Day 15â€“16',
    title: 'System Design Foundations: Caching, Sharding & Rate Limiting',
    category: 'Architecture',
    duration: '2.5 hrs',
    completed: false,
  },
  {
    id: 'sp-10',
    week: 3,
    dayRange: 'Day 17â€“18',
    title: 'Advanced SQL Window Functions, B+ Tree Indexes & OS Locks',
    category: 'Core CS',
    duration: '2.5 hrs',
    completed: false,
  },
  {
    id: 'sp-11',
    week: 3,
    dayRange: 'Day 19',
    title: 'Microsoft & Oracle Full-Dress Technical Panel Simulation',
    category: 'Mock Interview',
    duration: '1.5 hrs',
    completed: false,
  },
  {
    id: 'sp-12',
    week: 3,
    dayRange: 'Day 20â€“21',
    title: 'STAR Behavioral Stories, Project Deep-Dive & Resume Polish',
    category: 'HR & Managerial',
    duration: '2.0 hrs',
    completed: false,
  },
];

export const INTERVIEW_ARCHIVES: InterviewArchive[] = [
  {
    id: 'arch-msft',
    company: 'Microsoft',
    role: 'SDE-1 (Campus Day-0)',
    packageLpa: 'â‚¹46 LPA',
    year: '2026-27 Batch',
    verdict: 'Selected',
    difficulty: 'Hard',
    rounds: [
      {
        roundName: 'Round 1 Â· Online Assessment (90 mins)',
        focus: '2 Medium-Hard Coding Questions on Codility',
        keyQuestions: [
          'Minimum swaps to group all 1s together in a circular binary array',
          'Maximum path sum in a binary tree with negative node values',
        ],
      },
      {
        roundName: 'Round 2 Â· Technical Interview I (45 mins)',
        focus: 'Trees, Graphs & Clean Production Code',
        keyQuestions: [
          'Serialize and deserialize a Binary Tree without global variables',
          'How does Java ConcurrentHashMap achieve segment/bucket-level locking?',
        ],
      },
      {
        roundName: 'Round 3 Â· As-Appropriate (AA) Managerial (45 mins)',
        focus: 'Low-Level Design + Resume Project Deep Dive',
        keyQuestions: [
          'Design an LRU Cache with TTL expiration and thread safety',
          'Walk through a production bug or bottleneck in your distributed job queue project',
        ],
      },
    ],
    advice:
      'Think aloud before typing code. Microsoft panelists score heavily on clarifying edge cases (null root, integer overflow) upfront.',
  },
  {
    id: 'arch-oracle',
    company: 'Oracle Server Tech',
    role: 'Member of Technical Staff',
    packageLpa: 'â‚¹31.5 LPA',
    year: '2026-27 Batch',
    verdict: 'Selected',
    difficulty: 'Hard',
    rounds: [
      {
        roundName: 'Round 1 Â· Core CS & Coding Screen',
        focus: 'DBMS Internals, OS Paging, 1 Graph Problem',
        keyQuestions: [
          'Why are B+ Trees preferred over Binary Search Trees and Hash Indexes for disk-backed RDBMS?',
          'Detect cycle in a directed dependency graph and output the cycle nodes',
        ],
      },
      {
        roundName: 'Round 2 Â· Systems & SQL Optimization',
        focus: 'Query Execution Plans & Concurrency',
        keyQuestions: [
          'Write a query using DENSE_RANK() to fetch top 3 earners per department without correlated subqueries',
          'Explain ACID durability using Write-Ahead Logging (WAL)',
        ],
      },
    ],
    advice:
      'Know database indexing and transaction isolation levels thoroughlyâ€”every MTS panelist drills into storage engine fundamentals.',
  },
  {
    id: 'arch-deloitte',
    company: 'Deloitte USI',
    role: 'Technology Analyst',
    packageLpa: 'â‚¹10.5 LPA',
    year: '2026-27 Batch',
    verdict: 'Selected',
    difficulty: 'Medium',
    rounds: [
      {
        roundName: 'Round 1 Â· Quantitative, Verbal & SQL Test',
        focus: 'Speed Aptitude + Joins/Aggregations',
        keyQuestions: [
          'Time-speed-distance & work-rate word problems under 60 seconds/item',
          'LEFT JOIN vs INNER JOIN row cardinality when foreign keys contain NULLs',
        ],
      },
      {
        roundName: 'Round 2 Â· Techno-Managerial Case Interview',
        focus: 'Resume Architecture + Client Scenario',
        keyQuestions: [
          'How would you migrate an on-premise student portal to cloud with zero downtime?',
          'Tell me about a time a teammate missed a deliverable right before a demo.',
        ],
      },
    ],
    advice:
      'Structure every behavioral answer with Situation, Task, Action, and quantified Result. Communication clarity carries 40% weight.',
  },
];

export const RESOURCE_ITEMS: ResourceItem[] = [
  {
    id: 'res-dsa-patterns',
    title: '14 Core DSA Patterns for Day-0 Product Drives',
    category: 'DSA & Algorithms',
    readTime: '12 min guide',
    updatedAt: 'Updated Oct 2026',
    summary:
      'Decision tree mapping problem constraints (N â‰¤ 20, N â‰¤ 10^5, sorted input, tree/DAG) directly to optimal algorithmic templates.',
    content: `14 CORE DSA PATTERNS â€” QUICK DECISION MATRIX

1. N â‰¤ 20 â†’ Bitmask DP / Backtracking with Pruning â€” O(2^N Â· N)
2. N â‰¤ 500 â†’ Cubic / Interval DP (Floyd-Warshall, Matrix Chain) â€” O(N^3)
3. N â‰¤ 5,000 â†’ 2D DP (Knapsack, LCS, Edit Distance) â€” O(N^2)
4. N â‰¤ 10^5 â†’ Sorting + Two Pointers, Sliding Window, Heap, Monotonic Stack, Binary Search on Answer â€” O(N log N) or O(N)
5. N â‰¤ 10^9 â†’ Logarithmic Binary Search, Matrix Exponentiation, Math â€” O(log N)

MUST-REVISE TEMPLATES BEFORE MICROSOFT / ORACLE:
â€¢ Monotonic Queue: Sliding Window Maximum in O(N)
â€¢ Tarjan / Kahn Topological Sort: Prerequisite & Build Order graphs
â€¢ Lowest Common Ancestor & Tree Rerooting
â€¢ 0/1 & Unbounded Knapsack 1D Space Optimization (iterate w backwards for 0/1, forwards for Unbounded)`,
  },
  {
    id: 'res-sql-window',
    title: 'Advanced SQL Window Functions & Indexing Handbook',
    category: 'Core CS (DBMS/OS/CN)',
    readTime: '9 min guide',
    updatedAt: 'Updated Oct 2026',
    summary:
      'Side-by-side SQL patterns for RANK, DENSE_RANK, LAG/LEAD, running totals, CTE recursion, and composite B+ Tree index ordering.',
    content: `ADVANCED SQL FOR CAMPUS TECHNICAL INTERVIEWS

1. TOP-N PER GROUP (Oracle / Deloitte Favorite):
WITH RankedSalaries AS (
  SELECT emp_name, dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT emp_name, dept_id, salary
FROM RankedSalaries
WHERE rnk <= 3;

2. COMPOSITE INDEX LEFT-PREFIX RULE:
Given CREATE INDEX idx_orders ON orders (customer_id, status, created_at):
â€¢ Uses index: WHERE customer_id = 42 AND status = 'PAID'
â€¢ Uses partial index: WHERE customer_id = 42 AND created_at > '2026-01-01' (stops range scan after customer_id)
â€¢ Skips index: WHERE status = 'PAID' (missing leftmost column customer_id)

3. ISOLATION LEVELS SUMMARY:
â€¢ Read Committed: Prevents Dirty Reads (PostgreSQL & Oracle default)
â€¢ Repeatable Read: Prevents Dirty + Non-Repeatable Reads (MySQL InnoDB default)
â€¢ Serializable: Prevents Phantom Reads via predicate/range locks or SSI`,
  },
  {
    id: 'res-os-concurrency',
    title: 'Operating Systems, Threads & Java Memory Model Notes',
    category: 'Core CS (DBMS/OS/CN)',
    readTime: '10 min guide',
    updatedAt: 'Updated Oct 2026',
    summary:
      'Crisp revision sheet covering process vs thread memory layout, page replacement (LRU), Coffman deadlock prevention, and volatile vs synchronized.',
    content: `OS & CONCURRENCY INTERVIEW REVISION

1. PROCESS VS THREAD MEMORY:
â€¢ Shared across threads of same process: Heap, Code/Text segment, Global/Static data, Open file descriptors.
â€¢ Private per thread: Stack, Program Counter (PC), CPU Registers.

2. JAVA CONCURRENCY ESSENTIALS:
â€¢ volatile: Guarantees visibility across CPU caches and prevents instruction reordering; does NOT guarantee atomicity for compound actions like count++.
â€¢ synchronized / ReentrantLock: Guarantees both mutual exclusion (atomicity) and happens-before visibility.
â€¢ BlockingQueue: Ideal thread-safe primitive for Producer-Consumer pipelines without manual wait()/notifyAll() pitfalls.

3. VIRTUAL MEMORY & THRASHING:
â€¢ TLB (Translation Lookaside Buffer) caches virtual-to-physical frame translations.
â€¢ Effective Access Time = hit_ratio Ã— (TLB + Mem) + (1 - hit_ratio) Ã— (TLB + 2 Ã— Mem).`,
  },
  {
    id: 'res-star-playbook',
    title: 'STAR Behavioral & Techno-Managerial Story Matrix',
    category: 'Behavioral & Resume',
    readTime: '7 min guide',
    updatedAt: 'Updated Sep 2026',
    summary:
      'Four battle-tested engineering stories structured around ownership, technical disagreement, tight deadlines, and debugging failure.',
    content: `STAR BEHAVIORAL MATRIX FOR ENGINEERING CANDIDATES

Keep every answer under 90â€“120 seconds:
â€¢ S (Situation - 15%): Crisp context (team size, project goal, constraint).
â€¢ T (Task - 15%): Your specific engineering responsibility.
â€¢ A (Action - 50%): First-person technical decisions ("I profiled...", "I benchmarked...", "I proposed...").
â€¢ R (Result - 20%): Quantified outcome + lesson learned.

HIGH-FREQUENCY PROMPTS:
1. "Tell me about a technical disagreement with a teammate."
   â†’ Focus on data-driven benchmarking (e.g., comparing Redis pub/sub vs PostgreSQL SKIP LOCKED latency) rather than personal friction.
2. "Describe a bug or failure that taught you a lesson."
   â†’ State root cause clearly, how you reproduced it in tests, and what automated safeguard you added.`,
  },
];

export const INITIAL_SETTINGS: PortalSettings = {
  minTargetCtc: 9.0,
  dailyGoalHours: 2.5,
  driveAlerts: true,
  mockReminders: true,
  tpoProfileVisible: true,
};