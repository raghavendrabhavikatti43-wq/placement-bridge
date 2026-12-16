export interface LearningTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface CodeExample {
  label?: string;
  code: string;
  output?: string;
  note?: string;
}

export interface SkillLesson {
  title: string;
  summary: string;
  details?: string[];
  tables?: LearningTable[];
  codeBlocks?: CodeExample[];
  code?: string;
  output?: string;
  commonMistakes?: string[];
}

export interface SkillLearningContent {
  skill: string;
  whatItIs: string;
  howItWorks: {
    summary: string;
    table?: LearningTable;
    keyPoints: string[];
    exampleLabel?: string;
    exampleCode?: string;
  };
  lessons: SkillLesson[];
  moreInterviewQuestions?: { q: string; a: string }[];
  howChallengesAreSolved: string[];
  interviewQuestions: { q: string; a: string }[];
}
