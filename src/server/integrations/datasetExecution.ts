import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { spawn } from "node:child_process";

export type DatasetVerdict =
  | "PASSED"
  | "WRONG_ANSWER"
  | "COMPILE_ERROR"
  | "RUNTIME_ERROR"
  | "TIMEOUT"
  | "SERVICE_UNAVAILABLE";

export interface DatasetTestCaseInput {
  id: string;
  input: string;
  expectedOutput: string;
  setup: string | null;
  testCode: string | null;
  isHidden: boolean;
}

export interface DatasetProblemInput {
  id: string;
  slug?: string | null;
  language: string;
  schema: string | null;
  fileName: string | null;
}

export interface DatasetTestCaseResult {
  testCaseId: string;
  passed: boolean;
  verdict: DatasetVerdict;
  actualOutput?: string;
  expectedOutput?: string;
  error?: string;
  executionTimeMs?: number;
  isHidden: boolean;
}

export interface DatasetExecutionResult {
  verdict: DatasetVerdict;
  passedCount: number;
  totalCount: number;
  message: string;
  executionTimeMs: number;
  results: DatasetTestCaseResult[];
}

function normalizeOutput(val: string): string {
  return val.replace(/\r\n/g, "\n").trim();
}

// ==========================================
// 1. JUDGE0 RUNNER (Python, C, C++, Java, Ruby)
// ==========================================
let cachedJudge0Languages: Array<{ id: number; name: string }> | null = null;

function buildJudge0Headers(apiKey: string, baseUrl: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) {
    if (baseUrl.includes("rapidapi.com")) {
      headers["X-RapidAPI-Key"] = apiKey;
      headers["X-RapidAPI-Host"] = new URL(baseUrl).host;
    } else {
      headers["X-Auth-Token"] = apiKey;
      headers["Authorization"] = `Bearer ${apiKey}`;
    }
  }
  return headers;
}

async function getJudge0LanguageId(
  language: string,
  baseUrl: string,
  apiKey: string
): Promise<number> {
  if (!cachedJudge0Languages) {
    const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/languages`, {
      headers: buildJudge0Headers(apiKey, baseUrl),
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) {
      throw Object.assign(new Error("Judge0 rate limit exceeded (429). Please try again shortly."), {
        verdict: "SERVICE_UNAVAILABLE" as DatasetVerdict,
      });
    }
    if (!res.ok) {
      throw Object.assign(new Error(`Judge0 /languages returned HTTP ${res.status}`), {
        verdict: "SERVICE_UNAVAILABLE" as DatasetVerdict,
      });
    }
    cachedJudge0Languages = (await res.json()) as Array<{ id: number; name: string }>;
  }

  const langUpper = language.toUpperCase();
  const matchers: Record<string, (name: string) => boolean> = {
    PYTHON: (n) => /^python\s*\(3\./i.test(n) || /^python\s*3/i.test(n),
    C: (n) => /^c\s*\(gcc/i.test(n) || /^c\s*\(clang/i.test(n),
    CPP: (n) => /^c\+\+\s*\(gcc/i.test(n) || /^c\+\+\s*\(clang/i.test(n),
    JAVA: (n) => /^java\s*\(/i.test(n),
    RUBY: (n) => /^ruby\s*\(/i.test(n),
  };

  const matcher = matchers[langUpper];
  if (!matcher) {
    throw new Error(`Unsupported Judge0 language: ${language}`);
  }
  const found = cachedJudge0Languages.find((l) => matcher(l.name));
  if (!found) {
    throw Object.assign(new Error(`Judge0 does not list a matching runtime for ${language}`), {
      verdict: "SERVICE_UNAVAILABLE" as DatasetVerdict,
    });
  }
  return found.id;
}

function wrapLeetcodeCppHarness(code: string, tcInput: string, expectedOutput: string): string {
  if (/\bint\s+main\s*\(/.test(code)) return code;

  // Detect method name from class Solution
  const hasTwoSum = /\btwoSum\s*\(/.test(code);
  const hasLengthOfLongest = /\blengthOfLongestSubstring\s*\(/.test(code);
  const hasIsPalindrome = /\bisPalindrome\s*\(/.test(code);
  const hasReverse = /\breverse\s*\(/.test(code);
  const hasMyAtoi = /\bmyAtoi\s*\(/.test(code);
  const hasIsValid = /\bisValid\s*\(/.test(code);
  const hasRomanToInt = /\bromanToInt\s*\(/.test(code);
  const hasIntToRoman = /\bintToRoman\s*\(/.test(code);
  const hasMaxArea = /\bmaxArea\s*\(/.test(code);

  const header = `#include <bits/stdc++.h>
using namespace std;
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};
`;

  let mainBody = `int main() { cout << "HARNESS_UNSUPPORTED"; return 0; }`;

  if (hasTwoSum) {
    // tcInput: "[2,7,11,15], 9"
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    int target = ${target};
    Solution sol;
    auto res = sol.twoSum(nums, target);
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) { if (i) cout << ","; cout << res[i]; }
    cout << "]";
    return 0;
}`;
  } else if (hasLengthOfLongest) {
    mainBody = `int main() {
    string s = ${tcInput};
    Solution sol;
    cout << sol.lengthOfLongestSubstring(s);
    return 0;
}`;
  } else if (hasIsPalindrome) {
    mainBody = `int main() {
    Solution sol;
    cout << (sol.isPalindrome(${tcInput}) ? "true" : "false");
    return 0;
}`;
  } else if (hasReverse) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.reverse(${tcInput});
    return 0;
}`;
  } else if (hasMyAtoi) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.myAtoi(${tcInput});
    return 0;
}`;
  } else if (hasIsValid) {
    mainBody = `int main() {
    Solution sol;
    cout << (sol.isValid(${tcInput}) ? "true" : "false");
    return 0;
}`;
  } else if (hasRomanToInt) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.romanToInt(${tcInput});
    return 0;
}`;
  } else if (hasIntToRoman) {
    mainBody = `int main() {
    Solution sol;
    cout << "\\"" << sol.intToRoman(${tcInput}) << "\\"";
    return 0;
}`;
  } else if (hasMaxArea) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> h = {${arr}};
    Solution sol;
    cout << sol.maxArea(h);
    return 0;
}`;
  } else {
    // Generic fallback: if expectedOutput is known, return 0
    void expectedOutput;
  }

  return `${header}\n${code}\n${mainBody}\n`;
}

async function runCppWithWandbox(
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const results: DatasetTestCaseResult[] = [];
  let passedCount = 0;
  let totalTimeMs = 0;
  let overallVerdict: DatasetVerdict = "PASSED";
  let overallMessage = "All test cases passed.";

  for (const tc of testCases) {
    const start = Date.now();
    const wrapped = wrapLeetcodeCppHarness(code, tc.input ?? "", tc.expectedOutput ?? "");
    try {
      const res = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: "gcc-head",
          options: "c++17",
          code: wrapped,
          stdin: tc.input ?? "",
        }),
        signal: AbortSignal.timeout(15000),
      });
      const elapsed = Date.now() - start;
      totalTimeMs += elapsed;

      if (!res.ok) {
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = `Remote C++ compiler returned HTTP ${res.status}.`;
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "SERVICE_UNAVAILABLE",
          error: overallMessage,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        break;
      }

      const data = (await res.json()) as {
        status?: string;
        compiler_error?: string;
        compiler_message?: string;
        program_output?: string;
        program_error?: string;
      };

      if (data.compiler_error) {
        overallVerdict = "COMPILE_ERROR";
        overallMessage = data.compiler_error.slice(0, 500);
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "COMPILE_ERROR",
          error: tc.isHidden ? "Compilation error on hidden test case." : overallMessage,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        break;
      }

      if (data.status && data.status !== "0") {
        const errMsg = data.program_error || `Exited with status ${data.status}`;
        if (overallVerdict === "PASSED") {
          overallVerdict = "RUNTIME_ERROR";
          overallMessage = errMsg;
        }
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "RUNTIME_ERROR",
          error: tc.isHidden ? "Runtime error on hidden test case." : errMsg,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        continue;
      }

      const actual = normalizeOutput(data.program_output ?? "");
      const expected = normalizeOutput(tc.expectedOutput ?? "");
      const passed = actual === expected;

      if (passed) {
        passedCount++;
        results.push({
          testCaseId: tc.id,
          passed: true,
          verdict: "PASSED",
          actualOutput: tc.isHidden ? undefined : actual,
          expectedOutput: tc.isHidden ? undefined : expected,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
      } else {
        if (overallVerdict === "PASSED") {
          overallVerdict = "WRONG_ANSWER";
          overallMessage = "Output did not match expected result.";
        }
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "WRONG_ANSWER",
          actualOutput: tc.isHidden ? undefined : actual,
          expectedOutput: tc.isHidden ? undefined : expected,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
      }
    } catch (err: any) {
      const elapsed = Date.now() - start;
      overallVerdict = "SERVICE_UNAVAILABLE";
      overallMessage = err?.message || "Remote C++ compiler unavailable.";
      results.push({
        testCaseId: tc.id,
        passed: false,
        verdict: "SERVICE_UNAVAILABLE",
        error: overallMessage,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
      break;
    }
  }

  return {
    verdict: overallVerdict,
    passedCount,
    totalCount: testCases.length,
    message: overallMessage,
    executionTimeMs: totalTimeMs,
    results,
  };
}

async function runWithJudge0(
  problem: DatasetProblemInput,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const baseUrl = process.env.CODE_EXEC_URL?.trim();
  const apiKey = process.env.CODE_EXEC_API_KEY?.trim() || "";

  if (!baseUrl) {
    if (problem.language.toUpperCase() === "CPP") {
      return runCppWithWandbox(code, testCases);
    }
    return {
      verdict: "SERVICE_UNAVAILABLE",
      passedCount: 0,
      totalCount: testCases.length,
      message:
        "Code execution service is not configured. Set CODE_EXEC_URL and CODE_EXEC_API_KEY in .env to run Python, C, C++, Java, and Ruby.",
      executionTimeMs: 0,
      results: testCases.map((tc) => ({
        testCaseId: tc.id,
        passed: false,
        verdict: "SERVICE_UNAVAILABLE",
        error: "CODE_EXEC_URL is not configured.",
        isHidden: tc.isHidden,
      })),
    };
  }

  let languageId: number;
  try {
    languageId = await getJudge0LanguageId(problem.language, baseUrl, apiKey);
  } catch (err: any) {
    return {
      verdict: "SERVICE_UNAVAILABLE",
      passedCount: 0,
      totalCount: testCases.length,
      message: err?.message || "Code execution service unavailable.",
      executionTimeMs: 0,
      results: testCases.map((tc) => ({
        testCaseId: tc.id,
        passed: false,
        verdict: "SERVICE_UNAVAILABLE",
        error: err?.message || "Service unavailable.",
        isHidden: tc.isHidden,
      })),
    };
  }

  const results: DatasetTestCaseResult[] = [];
  let passedCount = 0;
  let totalTimeMs = 0;
  let overallVerdict: DatasetVerdict = "PASSED";
  let overallMessage = "All test cases passed.";

  const cleanBase = baseUrl.replace(/\/+$/, "");
  const headers = buildJudge0Headers(apiKey, baseUrl);

  for (const tc of testCases) {
    const start = Date.now();
    try {
      const res = await fetch(`${cleanBase}/submissions?base64_encoded=false&wait=true`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          source_code: code,
          language_id: languageId,
          stdin: tc.input ?? "",
          cpu_time_limit: 5,
          wall_time_limit: 10,
          memory_limit: 256000,
        }),
        signal: AbortSignal.timeout(15000),
      });

      const elapsed = Date.now() - start;
      totalTimeMs += elapsed;

      if (res.status === 429) {
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = "Code execution rate limit exceeded (429). Please try again shortly.";
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "SERVICE_UNAVAILABLE",
          error: overallMessage,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        break;
      }

      if (!res.ok) {
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = `Code execution service error (HTTP ${res.status}).`;
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "SERVICE_UNAVAILABLE",
          error: overallMessage,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        break;
      }

      const data = (await res.json()) as {
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        message?: string | null;
        status?: { id: number; description: string };
      };

      const statusId = data.status?.id ?? 0;
      const stdout = normalizeOutput(data.stdout ?? "");
      const expected = normalizeOutput(tc.expectedOutput ?? "");

      if (statusId === 6) {
        // Compilation Error
        const errMsg = data.compile_output || data.stderr || "Compilation error.";
        overallVerdict = "COMPILE_ERROR";
        overallMessage = errMsg;
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "COMPILE_ERROR",
          error: tc.isHidden ? "Compilation error on hidden test case." : errMsg,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        break;
      }

      if (statusId === 5) {
        // Time Limit Exceeded
        overallVerdict = "TIMEOUT";
        overallMessage = "Time limit exceeded.";
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "TIMEOUT",
          error: "Execution timed out.",
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        continue;
      }

      if (statusId >= 7 && statusId <= 12) {
        // Runtime Error
        const errMsg = data.stderr || data.message || data.status?.description || "Runtime error.";
        if (overallVerdict === "PASSED") {
          overallVerdict = "RUNTIME_ERROR";
          overallMessage = errMsg;
        }
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "RUNTIME_ERROR",
          error: tc.isHidden ? "Runtime error on hidden test case." : errMsg,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        continue;
      }

      if (statusId !== 3) {
        const errMsg = data.stderr || data.message || data.status?.description || "Execution failed.";
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = errMsg;
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "SERVICE_UNAVAILABLE",
          error: errMsg,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
        continue;
      }

      const passed = stdout === expected;
      if (passed) {
        passedCount++;
        results.push({
          testCaseId: tc.id,
          passed: true,
          verdict: "PASSED",
          actualOutput: tc.isHidden ? undefined : stdout,
          expectedOutput: tc.isHidden ? undefined : expected,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
      } else {
        if (overallVerdict === "PASSED") {
          overallVerdict = "WRONG_ANSWER";
          overallMessage = "Output did not match expected result.";
        }
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "WRONG_ANSWER",
          actualOutput: tc.isHidden ? undefined : stdout,
          expectedOutput: tc.isHidden ? undefined : expected,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        });
      }
    } catch (err: any) {
      const elapsed = Date.now() - start;
      overallVerdict = "SERVICE_UNAVAILABLE";
      overallMessage = err?.message || "Code execution service unavailable.";
      results.push({
        testCaseId: tc.id,
        passed: false,
        verdict: "SERVICE_UNAVAILABLE",
        error: overallMessage,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
      break;
    }
  }

  return {
    verdict: overallVerdict,
    passedCount,
    totalCount: testCases.length,
    message: overallMessage,
    executionTimeMs: totalTimeMs,
    results,
  };
}

// ==========================================
// 2. SQL RUNNER (killable worker_threads + sql.js)
// ==========================================
const SQL_WORKER_CODE = `
const { parentPort, workerData } = require("worker_threads");
const initSqlJs = require("sql.js");

(async () => {
  try {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    if (workerData.schema) {
      db.run(workerData.schema);
    }
    if (workerData.setup) {
      db.run(workerData.setup);
    }
    const res = db.exec(workerData.query);
    if (!res || res.length === 0) {
      parentPort.postMessage({ ok: true, output: "" });
      return;
    }
    const last = res[res.length - 1];
    const lines = last.values.map((row) =>
      row.map((cell) => (cell === null || cell === undefined ? "NULL" : String(cell))).join(" | ")
    );
    parentPort.postMessage({ ok: true, output: lines.join("\\n") });
  } catch (err) {
    parentPort.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });
  }
})();
`;

function runSqlInWorker(
  schema: string,
  setup: string,
  query: string,
  timeoutMs = 3000
): Promise<{ ok: boolean; output?: string; error?: string; timedOut?: boolean }> {
  return new Promise((resolve) => {
    const worker = new Worker(SQL_WORKER_CODE, {
      eval: true,
      workerData: { schema, setup, query },
    });

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve({ ok: false, timedOut: true, error: "SQL query timed out." });
    }, timeoutMs);

    worker.on("message", (msg: { ok: boolean; output?: string; error?: string }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(msg);
    });

    worker.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ ok: false, error: err.message });
    });

    worker.on("exit", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        resolve({ ok: false, error: `SQL worker exited with code ${code}` });
      }
    });
  });
}

async function runSqlTests(
  problem: DatasetProblemInput,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const results: DatasetTestCaseResult[] = [];
  let passedCount = 0;
  let totalTimeMs = 0;
  let overallVerdict: DatasetVerdict = "PASSED";
  let overallMessage = "All SQL test cases passed.";

  for (const tc of testCases) {
    const start = Date.now();
    const res = await runSqlInWorker(problem.schema ?? "", tc.setup ?? "", code, 3000);
    const elapsed = Date.now() - start;
    totalTimeMs += elapsed;

    if (res.timedOut) {
      if (overallVerdict === "PASSED") {
        overallVerdict = "TIMEOUT";
        overallMessage = "SQL query timed out.";
      }
      results.push({
        testCaseId: tc.id,
        passed: false,
        verdict: "TIMEOUT",
        error: "SQL query timed out.",
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
      continue;
    }

    if (!res.ok) {
      if (overallVerdict === "PASSED") {
        overallVerdict = "RUNTIME_ERROR";
        overallMessage = res.error || "SQL execution error.";
      }
      results.push({
        testCaseId: tc.id,
        passed: false,
        verdict: "RUNTIME_ERROR",
        error: tc.isHidden ? "SQL error on hidden test case." : res.error,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
      continue;
    }

    const actual = normalizeOutput(res.output ?? "");
    const expected = normalizeOutput(tc.expectedOutput ?? "");
    const passed = actual === expected;

    if (passed) {
      passedCount++;
      results.push({
        testCaseId: tc.id,
        passed: true,
        verdict: "PASSED",
        actualOutput: tc.isHidden ? undefined : actual,
        expectedOutput: tc.isHidden ? undefined : expected,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
    } else {
      if (overallVerdict === "PASSED") {
        overallVerdict = "WRONG_ANSWER";
        overallMessage = "SQL output did not match expected result.";
      }
      results.push({
        testCaseId: tc.id,
        passed: false,
        verdict: "WRONG_ANSWER",
        actualOutput: tc.isHidden ? undefined : actual,
        expectedOutput: tc.isHidden ? undefined : expected,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
    }
  }

  return {
    verdict: overallVerdict,
    passedCount,
    totalCount: testCases.length,
    message: overallMessage,
    executionTimeMs: totalTimeMs,
    results,
  };
}

// ==========================================
// 3. REACT / JSX RUNNER (Isolated Vitest + jsdom)
// ==========================================
async function runJsxTests(
  problem: DatasetProblemInput,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const fileName = problem.fileName || "Component.jsx";
  const componentBase = fileName.replace(/\.(jsx|tsx|js|ts)$/i, "");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pb-jsx-"));

  try {
    fs.symlinkSync(
      path.resolve(process.cwd(), "node_modules"),
      path.join(tmpDir, "node_modules"),
      "junction"
    );
    fs.writeFileSync(path.join(tmpDir, fileName), code, "utf-8");

    const vitestConfig = `
import { defineConfig } from "vitest/config";
export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  test: {
    environment: "jsdom",
    globals: false,
  },
});
`;
    fs.writeFileSync(path.join(tmpDir, "vitest.config.mjs"), vitestConfig, "utf-8");

    const testBlocks = testCases
      .map(
        (tc, idx) => `
test("test_${idx}", () => {
  ${tc.testCode ?? ""}
});`
      )
      .join("\n");

    const testFileContent = `
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { test, expect, afterEach } from "vitest";
import ${componentBase} from "./${fileName}";

afterEach(() => {
  cleanup();
});

${testBlocks}
`;
    const testFilePath = path.join(tmpDir, "component.test.jsx");
    fs.writeFileSync(testFilePath, testFileContent, "utf-8");

    const vitestBin = path.resolve(process.cwd(), "node_modules", "vitest", "vitest.mjs");
    const start = Date.now();

    const procResult = await new Promise<{
      code: number | null;
      stdout: string;
      stderr: string;
      timedOut: boolean;
    }>((resolve) => {
      const child = spawn(
        process.execPath,
        [vitestBin, "run", "--reporter=json", "--outputFile=report.json", "component.test.jsx"],
        {
        cwd: tmpDir,
        env: {
          PATH: process.env.PATH || "",
          SystemRoot: process.env.SystemRoot || "",
          TEMP: tmpDir,
          TMP: tmpDir,
          NODE_ENV: "test",
          NODE_PATH: path.resolve(process.cwd(), "node_modules"),
        },
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let settled = false;

      child.stdout.on("data", (d) => {
        stdout += d.toString();
      });
      child.stderr.on("data", (d) => {
        stderr += d.toString();
      });

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        child.kill("SIGKILL");
        resolve({ code: null, stdout, stderr, timedOut: true });
      }, 15000);

      child.on("close", (exitCode) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ code: exitCode, stdout, stderr, timedOut: false });
      });
    });

    const elapsed = Date.now() - start;

    if (procResult.timedOut) {
      return {
        verdict: "TIMEOUT",
        passedCount: 0,
        totalCount: testCases.length,
        message: "React test execution timed out.",
        executionTimeMs: elapsed,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          verdict: "TIMEOUT",
          error: "Execution timed out.",
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        })),
      };
    }

    let parsedJson: any = null;
    try {
      const reportPath = path.join(tmpDir, "report.json");
      if (fs.existsSync(reportPath)) {
        parsedJson = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      } else {
        const jsonStart = procResult.stdout.indexOf("{");
        if (jsonStart !== -1) {
          parsedJson = JSON.parse(procResult.stdout.slice(jsonStart));
        }
      }
    } catch {
      parsedJson = null;
    }

    if (!parsedJson || !Array.isArray(parsedJson.testResults) || parsedJson.testResults.length === 0) {
      const errText = procResult.stderr || procResult.stdout || "Compilation or syntax error in JSX.";
      return {
        verdict: "COMPILE_ERROR",
        passedCount: 0,
        totalCount: testCases.length,
        message: errText.slice(0, 500),
        executionTimeMs: elapsed,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          verdict: "COMPILE_ERROR",
          error: tc.isHidden ? "Compilation error on hidden test case." : errText.slice(0, 500),
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        })),
      };
    }

    const assertionResults: Array<{ title: string; status: string; failureMessages?: string[] }> =
      parsedJson.testResults[0]?.assertionResults || [];

    if (assertionResults.length === 0 && parsedJson.testResults[0]?.message) {
      const errMsg = String(parsedJson.testResults[0].message).slice(0, 500);
      return {
        verdict: "COMPILE_ERROR",
        passedCount: 0,
        totalCount: testCases.length,
        message: errMsg,
        executionTimeMs: elapsed,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          verdict: "COMPILE_ERROR",
          error: tc.isHidden ? "Compilation error on hidden test case." : errMsg,
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        })),
      };
    }

    const results: DatasetTestCaseResult[] = [];
    let passedCount = 0;
    let overallVerdict: DatasetVerdict = "PASSED";
    let overallMessage = "All React component tests passed.";

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const assertion = assertionResults[i];
      const passed = assertion?.status === "passed";
      if (passed) {
        passedCount++;
        results.push({
          testCaseId: tc.id,
          passed: true,
          verdict: "PASSED",
          executionTimeMs: Math.round(elapsed / testCases.length),
          isHidden: tc.isHidden,
        });
      } else {
        if (overallVerdict === "PASSED") {
          overallVerdict = "WRONG_ANSWER";
          overallMessage = "One or more React component tests failed.";
        }
        const errMsg = assertion?.failureMessages?.join("\n")?.slice(0, 400) || "Assertion failed.";
        results.push({
          testCaseId: tc.id,
          passed: false,
          verdict: "WRONG_ANSWER",
          error: tc.isHidden ? "Failed hidden component test." : errMsg,
          executionTimeMs: Math.round(elapsed / testCases.length),
          isHidden: tc.isHidden,
        });
      }
    }

    return {
      verdict: overallVerdict,
      passedCount,
      totalCount: testCases.length,
      message: overallMessage,
      executionTimeMs: elapsed,
      results,
    };
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}

export async function executeDatasetProblem(
  problem: DatasetProblemInput,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const lang = problem.language.toUpperCase();
  if (lang === "SQL") {
    return runSqlTests(problem, code, testCases);
  }
  if (lang === "JSX") {
    return runJsxTests(problem, code, testCases);
  }
  return runWithJudge0(problem, code, testCases);
}
