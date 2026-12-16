import fs from "node:fs";
import path from "node:path";
import pkg from "@prisma/client";
import type { Difficulty as DifficultyType } from "@prisma/client";

const { PrismaClient } = pkg;

interface LcQuestion {
  id: number;
  title: string;
  difficulty: string;
  topics: string;
  description: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  boilerplate: string;
  solution: string;
  testCases: Array<{ input: string; expectedOutput: string }>;
}

function mapDifficulty(raw: string): DifficultyType {
  const norm = raw.trim().toLowerCase();
  if (norm === "easy") return "EASY";
  if (norm === "medium") return "MEDIUM";
  if (norm === "hard") return "HARD";
  throw new Error(`Invalid difficulty "${raw}"`);
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const filePath = path.resolve(process.cwd(), "leetcode_26_50_dataset.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const questions = JSON.parse(raw) as LcQuestion[];
    if (!Array.isArray(questions) || questions.length !== 25) {
      throw new Error(`Expected 25 questions, found ${Array.isArray(questions) ? questions.length : 0}`);
    }

    let count = 0;
    let tcCount = 0;
    for (const q of questions) {
      const slug = `lc-${q.id}`;
      const problem = await prisma.codingProblem.upsert({
        where: { slug },
        update: {
          skill: null,
          externalQuestionId: q.id,
          title: q.title,
          difficulty: mapDifficulty(q.difficulty),
          topic: q.topics,
          language: "CPP",
          description: q.description,
          constraints: q.constraints,
          sampleInput: q.sampleInput,
          sampleOutput: q.sampleOutput,
          boilerplate: q.boilerplate,
          solution: q.solution,
          cppStarter: q.boilerplate,
          isActive: true,
        },
        create: {
          slug,
          skill: null,
          externalQuestionId: q.id,
          title: q.title,
          difficulty: mapDifficulty(q.difficulty),
          topic: q.topics,
          language: "CPP",
          description: q.description,
          inputFormat: "",
          outputFormat: "",
          constraints: q.constraints,
          sampleInput: q.sampleInput,
          sampleOutput: q.sampleOutput,
          boilerplate: q.boilerplate,
          solution: q.solution,
          cppStarter: q.boilerplate,
          isActive: true,
        },
      });

      await prisma.codingTestCase.deleteMany({ where: { problemId: problem.id } });
      await prisma.codingTestCase.createMany({
        data: q.testCases.map((tc, idx) => ({
          problemId: problem.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: idx >= 2,
        })),
      });

      count++;
      tcCount += q.testCases.length;
    }

    console.log(`Successfully imported ${count} problems (26-50) and ${tcCount} test cases!`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
