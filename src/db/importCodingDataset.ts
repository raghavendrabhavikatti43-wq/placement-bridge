import fs from "node:fs";
import path from "node:path";
import pkg from "@prisma/client";
import type { PrismaClient as PrismaClientType, CodingLanguage as CodingLanguageType, Difficulty as DifficultyType } from "@prisma/client";

const { PrismaClient } = pkg;

const EXPECTED_SKILLS = [
  "Algorithms",
  "Data Structures",
  "Mathematics",
  "Artificial Intelligence",
  "C",
  "C++",
  "Java",
  "Python",
  "Ruby",
  "SQL",
  "React",
];

const VALID_LANGUAGES = new Set(["python", "c", "cpp", "java", "ruby", "sql", "jsx"]);

interface DatasetTestCase {
  input?: string;
  expectedOutput?: string;
  setup?: string;
  testCode?: string;
}

interface DatasetQuestion {
  id: number;
  title: string;
  difficulty: string;
  description: string;
  language: string;
  boilerplate: string;
  solution: string;
  schema?: string;
  fileName?: string;
  testCases: DatasetTestCase[];
}

interface DatasetSkillBlock {
  skill: string;
  questions: DatasetQuestion[];
}

function mapDifficulty(raw: string): DifficultyType {
  const norm = raw.trim().toLowerCase();
  if (norm === "easy") return "EASY";
  if (norm === "medium") return "MEDIUM";
  if (norm === "hard") return "HARD";
  throw new Error(`Invalid difficulty "${raw}"`);
}

function mapLanguage(raw: string): string {
  const norm = raw.trim().toLowerCase();
  switch (norm) {
    case "python":
      return "PYTHON";
    case "c":
      return "C";
    case "cpp":
      return "CPP";
    case "java":
      return "JAVA";
    case "ruby":
      return "RUBY";
    case "sql":
      return "SQL";
    case "jsx":
      return "JSX";
    default:
      throw new Error(`Unsupported language "${raw}"`);
  }
}

export function validateDataset(data: unknown): DatasetSkillBlock[] {
  if (!Array.isArray(data)) {
    throw new Error("Dataset root must be an array.");
  }
  if (data.length !== 11) {
    throw new Error(`Expected 11 skills, found ${data.length}.`);
  }

  const seenSkills = new Set<string>();
  let totalQuestions = 0;

  for (const block of data) {
    if (!block || typeof block !== "object") {
      throw new Error("Each skill block must be an object.");
    }
    const { skill, questions } = block as DatasetSkillBlock;
    if (typeof skill !== "string" || !skill.trim()) {
      throw new Error("Skill block is missing a valid 'skill' name.");
    }
    if (!EXPECTED_SKILLS.includes(skill)) {
      throw new Error(`Unexpected skill "${skill}". Expected one of: ${EXPECTED_SKILLS.join(", ")}`);
    }
    if (seenSkills.has(skill)) {
      throw new Error(`Duplicate skill "${skill}" in dataset.`);
    }
    seenSkills.add(skill);

    if (!Array.isArray(questions) || questions.length !== 10) {
      throw new Error(`Skill "${skill}" must have exactly 10 questions (found ${Array.isArray(questions) ? questions.length : 0}).`);
    }

    const seenIds = new Set<number>();
    for (const q of questions) {
      if (typeof q.id !== "number" || !Number.isInteger(q.id)) {
        throw new Error(`Skill "${skill}" has a question with invalid id.`);
      }
      if (seenIds.has(q.id)) {
        throw new Error(`Skill "${skill}" has duplicate question id ${q.id}.`);
      }
      seenIds.add(q.id);

      for (const field of ["title", "difficulty", "description", "language", "boilerplate", "solution"] as const) {
        if (typeof q[field] !== "string" || q[field].trim().length === 0) {
          throw new Error(`Skill "${skill}" question ${q.id} is missing required field "${field}".`);
        }
      }

      if (!VALID_LANGUAGES.has(q.language)) {
        throw new Error(`Skill "${skill}" question ${q.id} has invalid language "${q.language}".`);
      }

      mapDifficulty(q.difficulty);

      if (!Array.isArray(q.testCases) || q.testCases.length === 0) {
        throw new Error(`Skill "${skill}" question ${q.id} must have at least 1 testCase.`);
      }

      if (q.language === "sql") {
        if (typeof q.schema !== "string" || !q.schema.trim()) {
          throw new Error(`SQL question ${skill}#${q.id} is missing "schema".`);
        }
        for (let i = 0; i < q.testCases.length; i++) {
          const tc = q.testCases[i];
          if (typeof tc.setup !== "string" || typeof tc.expectedOutput !== "string") {
            throw new Error(`SQL question ${skill}#${q.id} testCase[${i}] must have "setup" and "expectedOutput".`);
          }
        }
      } else if (q.language === "jsx") {
        if (typeof q.fileName !== "string" || !q.fileName.trim()) {
          throw new Error(`JSX question ${skill}#${q.id} is missing "fileName".`);
        }
        for (let i = 0; i < q.testCases.length; i++) {
          const tc = q.testCases[i];
          if (typeof tc.testCode !== "string" || !tc.testCode.trim()) {
            throw new Error(`JSX question ${skill}#${q.id} testCase[${i}] must have "testCode".`);
          }
        }
      } else {
        for (let i = 0; i < q.testCases.length; i++) {
          const tc = q.testCases[i];
          if (typeof tc.input !== "string" || typeof tc.expectedOutput !== "string") {
            throw new Error(`Question ${skill}#${q.id} testCase[${i}] must have "input" and "expectedOutput".`);
          }
        }
      }

      totalQuestions++;
    }
  }

  if (totalQuestions !== 110) {
    throw new Error(`Expected 110 total questions, found ${totalQuestions}.`);
  }

  return data as DatasetSkillBlock[];
}

export async function importCodingDataset(prismaClient?: PrismaClientType) {
  const prisma = prismaClient ?? new PrismaClient();
  const shouldDisconnect = !prismaClient;

  try {
    const datasetPath = path.resolve(process.cwd(), "coding_practice_dataset.json");
    if (!fs.existsSync(datasetPath)) {
      throw new Error(`Dataset file not found at ${datasetPath}`);
    }

    const raw = fs.readFileSync(datasetPath, "utf-8");
    const parsed = JSON.parse(raw);
    const blocks = validateDataset(parsed);

    let upsertedProblems = 0;
    let upsertedTestCases = 0;

    for (const block of blocks) {
      for (const q of block.questions) {
        const difficulty = mapDifficulty(q.difficulty);
        const language = mapLanguage(q.language);
        const slug = `${block.skill.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${q.id}`;

        const problem = await prisma.codingProblem.upsert({
          where: {
            skill_externalQuestionId: {
              skill: block.skill,
              externalQuestionId: q.id,
            },
          },
          update: {
            slug,
            title: q.title,
            difficulty,
            topic: block.skill,
            language,
            description: q.description,
            boilerplate: q.boilerplate,
            solution: q.solution,
            schema: q.schema ?? null,
            fileName: q.fileName ?? null,
          },
          create: {
            slug,
            skill: block.skill,
            externalQuestionId: q.id,
            title: q.title,
            difficulty,
            topic: block.skill,
            language,
            description: q.description,
            boilerplate: q.boilerplate,
            solution: q.solution,
            schema: q.schema ?? null,
            fileName: q.fileName ?? null,
            inputFormat: "",
            outputFormat: "",
            constraints: "",
            sampleInput: q.testCases[0]?.input ?? q.testCases[0]?.setup ?? "",
            sampleOutput: q.testCases[0]?.expectedOutput ?? "",
          },
        });

        await prisma.codingTestCase.deleteMany({
          where: { problemId: problem.id },
        });

        await prisma.codingTestCase.createMany({
          data: q.testCases.map((tc, idx) => ({
            problemId: problem.id,
            input: tc.input ?? "",
            expectedOutput: tc.expectedOutput ?? "",
            setup: tc.setup ?? null,
            testCode: tc.testCode ?? null,
            isHidden: idx > 0,
          })),
        });

        upsertedProblems++;
        upsertedTestCases += q.testCases.length;
      }
    }

    console.log(
      `Imported ${blocks.length} skills, ${upsertedProblems} problems, and ${upsertedTestCases} test cases.`
    );
    return { skills: blocks.length, problems: upsertedProblems, testCases: upsertedTestCases };
  } finally {
    if (shouldDisconnect) {
      await prisma.$disconnect();
    }
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isMain) {
  importCodingDataset()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Dataset import failed:", err);
      process.exit(1);
    });
}
