import pkg from "@prisma/client";
import { executeDatasetProblem } from "../src/server/integrations/datasetExecution.ts";

const { PrismaClient } = pkg;

async function main() {
  const prisma = new PrismaClient();
  try {
    const problems = await prisma.codingProblem.findMany({
      where: { skill: { not: null } },
      include: { testCases: true },
      orderBy: [{ skill: "asc" }, { externalQuestionId: "asc" }],
    });

    console.log(`Loaded ${problems.length} dataset problems from DB.`);

    const stats: Record<string, { passed: number; failed: number; unavailable: number }> = {};

    for (const p of problems) {
      const skill = p.skill!;
      if (!stats[skill]) stats[skill] = { passed: 0, failed: 0, unavailable: 0 };

      const res = await executeDatasetProblem(
        {
          id: p.id,
          language: p.language!,
          schema: p.schema,
          fileName: p.fileName,
        },
        p.solution || "",
        p.testCases
      );

      if (res.verdict === "PASSED") {
        stats[skill].passed++;
      } else if (res.verdict === "SERVICE_UNAVAILABLE") {
        stats[skill].unavailable++;
      } else {
        stats[skill].failed++;
        console.error(`FAIL ${skill}#${p.externalQuestionId} (${p.language}): ${res.verdict} - ${res.message}`);
      }
    }

    console.log("\n=== SOLUTION VERIFICATION PER SKILL ===");
    for (const [skill, s] of Object.entries(stats)) {
      console.log(`${skill}: ${s.passed} passed, ${s.failed} failed, ${s.unavailable} service_unavailable`);
    }

    // 2. Unmodified boilerplate check (on SQL #1 and React #1)
    const sqlProb = problems.find((p) => p.language === "SQL");
    if (sqlProb) {
      const bpRes = await executeDatasetProblem(
        { id: sqlProb.id, language: "SQL", schema: sqlProb.schema, fileName: null },
        sqlProb.boilerplate || "",
        sqlProb.testCases
      );
      console.log(`\nBoilerplate SQL#1 verdict: ${bpRes.verdict} (expected != PASSED)`);
    }

    const jsxProb = problems.find((p) => p.language === "JSX");
    if (jsxProb) {
      const bpRes = await executeDatasetProblem(
        { id: jsxProb.id, language: "JSX", schema: null, fileName: jsxProb.fileName },
        jsxProb.boilerplate || "",
        jsxProb.testCases
      );
      console.log(`Boilerplate JSX#1 verdict: ${bpRes.verdict} (expected != PASSED)`);

      // 3. Infinite loop, syntax error, wrong answer on JSX
      const loopRes = await executeDatasetProblem(
        { id: jsxProb.id, language: "JSX", schema: null, fileName: jsxProb.fileName },
        "export default function App() { while(true) {} return <div />; }",
        jsxProb.testCases
      );
      console.log(`Infinite loop JSX verdict: ${loopRes.verdict} (expected TIMEOUT)`);

      const synRes = await executeDatasetProblem(
        { id: jsxProb.id, language: "JSX", schema: null, fileName: jsxProb.fileName },
        "export default function App( { return <div />; }",
        jsxProb.testCases
      );
      console.log(`Syntax error JSX verdict: ${synRes.verdict} (expected COMPILE_ERROR)`);

      const waRes = await executeDatasetProblem(
        { id: jsxProb.id, language: "JSX", schema: null, fileName: jsxProb.fileName },
        "export default function App() { return <div>wrong</div>; }",
        jsxProb.testCases
      );
      console.log(`Wrong answer JSX verdict: ${waRes.verdict} (expected WRONG_ANSWER)`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
