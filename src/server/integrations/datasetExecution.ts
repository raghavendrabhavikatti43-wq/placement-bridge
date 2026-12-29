import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { spawn } from "node:child_process";
import { GoogleGenAI, Type } from "@google/genai";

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
static ListNode* buildList(const vector<int>& v) {
    ListNode dummy(0), *t = &dummy;
    for (int x : v) { t->next = new ListNode(x); t = t->next; }
    return dummy.next;
}
static void printList(ListNode* h) {
    cout << "[";
    bool first = true;
    while (h) { if (!first) cout << ","; first = false; cout << h->val; h = h->next; }
    cout << "]";
}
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
  } else if (/\bremoveDuplicates\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    int k = sol.removeDuplicates(nums);
    cout << k << " [";
    for (int i = 0; i < k && i < (int)nums.size(); ++i) { if (i) cout << ","; cout << nums[i]; }
    cout << "]";
    return 0;
}`;
  } else if (/\bremoveElement\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const val = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    int val = ${val};
    Solution sol;
    int k = sol.removeElement(nums, val);
    vector<int> out(nums.begin(), nums.begin() + min(k, (int)nums.size()));
    sort(out.begin(), out.end());
    cout << k << " [";
    for (size_t i = 0; i < out.size(); ++i) { if (i) cout << ","; cout << out[i]; }
    cout << "]";
    return 0;
}`;
  } else if (/\bstrStr\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.strStr(${tcInput});
    return 0;
}`;
  } else if (/\bdivide\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.divide(${tcInput});
    return 0;
}`;
  } else if (/\bfindSubstring\s*\(/.test(code)) {
    const m = tcInput.match(/^("(?:[^"\\]|\\.)*")\s*,\s*\[(.*)\]$/s);
    const sLit = m ? m[1] : '""';
    const wArr = m ? m[2] : "";
    mainBody = `int main() {
    string s = ${sLit};
    vector<string> words = {${wArr}};
    Solution sol;
    auto res = sol.findSubstring(s, words);
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) { if (i) cout << ","; cout << res[i]; }
    cout << "]";
    return 0;
}`;
  } else if (/\bnextPermutation\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    sol.nextPermutation(nums);
    cout << "[";
    for (size_t i = 0; i < nums.size(); ++i) { if (i) cout << ","; cout << nums[i]; }
    cout << "]";
    return 0;
}`;
  } else if (/\blongestValidParentheses\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << sol.longestValidParentheses(${tcInput});
    return 0;
}`;
  } else if (/\bsearchRange\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    auto res = sol.searchRange(nums, ${target});
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) { if (i) cout << ","; cout << res[i]; }
    cout << "]";
    return 0;
}`;
  } else if (/\bsearchInsert\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    cout << sol.searchInsert(nums, ${target});
    return 0;
}`;
  } else if (/\bsearch\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    cout << sol.search(nums, ${target});
    return 0;
}`;
  } else if (/\bisValidSudoku\s*\(/.test(code)) {
    const cppBoard = tcInput.replace(/"(.)"/g, "'$1'").replace(/\[/g, "{").replace(/\]/g, "}");
    mainBody = `int main() {
    vector<vector<char>> board = ${cppBoard};
    Solution sol;
    cout << (sol.isValidSudoku(board) ? "true" : "false");
    return 0;
}`;
  } else if (/\bsolveSudoku\s*\(/.test(code)) {
    const cppBoard = tcInput.replace(/"(.)"/g, "'$1'").replace(/\[/g, "{").replace(/\]/g, "}");
    mainBody = `int main() {
    vector<vector<char>> board = ${cppBoard};
    Solution sol;
    sol.solveSudoku(board);
    cout << "[";
    for (size_t r = 0; r < board.size(); ++r) {
        if (r) cout << ",";
        cout << "[";
        for (size_t c = 0; c < board[r].size(); ++c) {
            if (c) cout << ",";
            cout << "\\"" << board[r][c] << "\\"";
        }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bcountAndSay\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << "\\"" << sol.countAndSay(${tcInput}) << "\\"";
    return 0;
}`;
  } else if (/\bcombinationSum2\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> c = {${arr}};
    Solution sol;
    auto res = sol.combinationSum2(c, ${target});
    for (auto &v : res) sort(v.begin(), v.end());
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bcombinationSum\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> c = {${arr}};
    Solution sol;
    auto res = sol.combinationSum(c, ${target});
    for (auto &v : res) sort(v.begin(), v.end());
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bfirstMissingPositive\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    cout << sol.firstMissingPositive(nums);
    return 0;
}`;
  } else if (/\btrap\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> h = {${arr}};
    Solution sol;
    cout << sol.trap(h);
    return 0;
}`;
  } else if (/\bmultiply\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << "\\"" << sol.multiply(${tcInput}) << "\\"";
    return 0;
}`;
  } else if (/\bisMatch\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << (sol.isMatch(${tcInput}) ? "true" : "false");
    return 0;
}`;
  } else if (/\bjump\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    cout << sol.jump(nums);
    return 0;
}`;
  } else if (/\bpermuteUnique\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    auto res = sol.permuteUnique(nums);
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bpermute\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    auto res = sol.permute(nums);
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\brotate\s*\(/.test(code)) {
    const cppMat = tcInput.replace(/\[/g, "{").replace(/\]/g, "}");
    mainBody = `int main() {
    vector<vector<int>> mat = ${cppMat};
    Solution sol;
    sol.rotate(mat);
    cout << "[";
    for (size_t i = 0; i < mat.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < mat[i].size(); ++j) { if (j) cout << ","; cout << mat[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bgroupAnagrams\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*)\]/s);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<string> strs = {${arr}};
    Solution sol;
    auto res = sol.groupAnagrams(strs);
    for (auto &g : res) sort(g.begin(), g.end());
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << "\\"" << res[i][j] << "\\""; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bmyPow\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << fixed << setprecision(5) << sol.myPow(${tcInput});
    return 0;
}`;
  } else if (/\baddTwoNumbers\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*\[(.*?)\]/);
    const a1 = m ? m[1] : "";
    const a2 = m ? m[2] : "";
    mainBody = `int main() {
    ListNode* l1 = buildList({${a1}});
    ListNode* l2 = buildList({${a2}});
    Solution sol;
    printList(sol.addTwoNumbers(l1, l2));
    return 0;
}`;
  } else if (/\bfindMedianSortedArrays\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*\[(.*?)\]/);
    const a1 = m ? m[1] : "";
    const a2 = m ? m[2] : "";
    mainBody = `int main() {
    vector<int> a = {${a1}}, b = {${a2}};
    Solution sol;
    cout << sol.findMedianSortedArrays(a, b);
    return 0;
}`;
  } else if (/\blongestPalindrome\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << "\\"" << sol.longestPalindrome(${tcInput}) << "\\"";
    return 0;
}`;
  } else if (/\bconvert\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    cout << "\\"" << sol.convert(${tcInput}) << "\\"";
    return 0;
}`;
  } else if (/\blongestCommonPrefix\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*)\]/s);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<string> strs = {${arr}};
    Solution sol;
    cout << "\\"" << sol.longestCommonPrefix(strs) << "\\"";
    return 0;
}`;
  } else if (/\bthreeSumClosest\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    cout << sol.threeSumClosest(nums, ${target});
    return 0;
}`;
  } else if (/\bthreeSum\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    auto res = sol.threeSum(nums);
    for (auto &v : res) sort(v.begin(), v.end());
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bletterCombinations\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    auto res = sol.letterCombinations(${tcInput});
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) { if (i) cout << ","; cout << "\\"" << res[i] << "\\""; }
    cout << "]";
    return 0;
}`;
  } else if (/\bfourSum\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(-?\d+)/);
    const arr = m ? m[1] : "";
    const target = m ? m[2] : "0";
    mainBody = `int main() {
    vector<int> nums = {${arr}};
    Solution sol;
    auto res = sol.fourSum(nums, ${target});
    for (auto &v : res) sort(v.begin(), v.end());
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) {
        if (i) cout << ",";
        cout << "[";
        for (size_t j = 0; j < res[i].size(); ++j) { if (j) cout << ","; cout << res[i][j]; }
        cout << "]";
    }
    cout << "]";
    return 0;
}`;
  } else if (/\bremoveNthFromEnd\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(\d+)/);
    const arr = m ? m[1] : "";
    const n = m ? m[2] : "1";
    mainBody = `int main() {
    ListNode* head = buildList({${arr}});
    Solution sol;
    printList(sol.removeNthFromEnd(head, ${n}));
    return 0;
}`;
  } else if (/\bmergeTwoLists\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*\[(.*?)\]/);
    const a1 = m ? m[1] : "";
    const a2 = m ? m[2] : "";
    mainBody = `int main() {
    ListNode* l1 = buildList({${a1}});
    ListNode* l2 = buildList({${a2}});
    Solution sol;
    printList(sol.mergeTwoLists(l1, l2));
    return 0;
}`;
  } else if (/\bgenerateParenthesis\s*\(/.test(code)) {
    mainBody = `int main() {
    Solution sol;
    auto res = sol.generateParenthesis(${tcInput});
    sort(res.begin(), res.end());
    cout << "[";
    for (size_t i = 0; i < res.size(); ++i) { if (i) cout << ","; cout << "\\"" << res[i] << "\\""; }
    cout << "]";
    return 0;
}`;
  } else if (/\bmergeKLists\s*\(/.test(code)) {
    const cppLists = tcInput.replace(/\[/g, "{").replace(/\]/g, "}");
    mainBody = `int main() {
    vector<vector<int>> raw = ${cppLists};
    vector<ListNode*> lists;
    for (auto &v : raw) lists.push_back(buildList(v));
    Solution sol;
    printList(sol.mergeKLists(lists));
    return 0;
}`;
  } else if (/\bswapPairs\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]/);
    const arr = m ? m[1] : "";
    mainBody = `int main() {
    ListNode* head = buildList({${arr}});
    Solution sol;
    printList(sol.swapPairs(head));
    return 0;
}`;
  } else if (/\breverseKGroup\s*\(/.test(code)) {
    const m = tcInput.match(/\[(.*?)\]\s*,\s*(\d+)/);
    const arr = m ? m[1] : "";
    const k = m ? m[2] : "1";
    mainBody = `int main() {
    ListNode* head = buildList({${arr}});
    Solution sol;
    printList(sol.reverseKGroup(head, ${k}));
    return 0;
}`;
  } else {
    // Generic fallback: if expectedOutput is known, return 0
    void expectedOutput;
  }

  return `${header}\n${code}\n${mainBody}\n`;
}

async function executeCppRemote(wrapped: string, stdin: string): Promise<{
  ok: boolean;
  httpStatus?: number;
  compilerError?: string;
  runtimeError?: string;
  stdout: string;
}> {
  // 1. Try Wandbox
  try {
    const res = await fetch("https://wandbox.org/api/compile.json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        compiler: "gcc-head",
        options: "c++17",
        code: wrapped,
        stdin,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        status?: string;
        compiler_error?: string;
        program_output?: string;
        program_error?: string;
      };
      if (data.compiler_error) {
        return { ok: true, compilerError: data.compiler_error, stdout: "" };
      }
      if (data.status && data.status !== "0") {
        return {
          ok: true,
          runtimeError: data.program_error || `Exited with status ${data.status}`,
          stdout: data.program_output ?? "",
        };
      }
      return { ok: true, stdout: data.program_output ?? "" };
    }
  } catch {
    // Fall through to Piston
  }

  // 2. Fallback to Piston API
  const pRes = await fetch("https://emkc.org/api/v2/piston/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language: "c++",
      version: "10.2.0",
      files: [{ name: "main.cpp", content: wrapped }],
      stdin,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!pRes.ok) {
    return { ok: false, httpStatus: pRes.status, stdout: "" };
  }

  const pData = (await pRes.json()) as {
    compile?: { code?: number; stderr?: string; output?: string };
    run?: { code?: number; stdout?: string; stderr?: string };
  };

  if (pData.compile && pData.compile.code !== 0) {
    return {
      ok: true,
      compilerError: pData.compile.stderr || pData.compile.output || "Compilation failed",
      stdout: "",
    };
  }
  if (pData.run && pData.run.code !== 0) {
    return {
      ok: true,
      runtimeError: pData.run.stderr || `Exited with status ${pData.run.code}`,
      stdout: pData.run.stdout ?? "",
    };
  }
  return { ok: true, stdout: pData.run?.stdout ?? "" };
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
      const remote = await executeCppRemote(wrapped, tc.input ?? "");
      const elapsed = Date.now() - start;
      totalTimeMs += elapsed;

      if (!remote.ok) {
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = `Remote C++ compiler returned HTTP ${remote.httpStatus ?? 503}.`;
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

      if (remote.compilerError) {
        overallVerdict = "COMPILE_ERROR";
        overallMessage = remote.compilerError.slice(0, 500);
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

      if (remote.runtimeError) {
        const errMsg = remote.runtimeError;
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

      const data = { program_output: remote.stdout };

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

const PISTON_LANG_MAP: Record<string, { language: string; version: string; fileName: string }> = {
  JAVA: { language: "java", version: "15.0.2", fileName: "Main.java" },
  PYTHON: { language: "python", version: "3.10.0", fileName: "main.py" },
  C: { language: "c", version: "10.2.0", fileName: "main.c" },
};

function formatRemoteHttpError(provider: string, status: number): string {
  if (status === 401 || status === 403) {
    return `${provider} authentication failed (HTTP ${status}). Verify your API key configuration on the server.`;
  }
  if (status === 429) {
    return `${provider} rate limit exceeded (HTTP 429). Please retry in a moment.`;
  }
  if (status >= 500) {
    return `${provider} server error (HTTP ${status}). Please try again later.`;
  }
  return `${provider} returned HTTP ${status}.`;
}

async function runWithPiston(
  langKey: string,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const cfg = PISTON_LANG_MAP[langKey] || PISTON_LANG_MAP.PYTHON;
  const pistonUrl = process.env.PISTON_URL?.trim() || "https://emkc.org/api/v2/piston/execute";
  const pistonApiKey = process.env.PISTON_API_KEY?.trim() || "";
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (pistonApiKey) {
    headers["Authorization"] = `Bearer ${pistonApiKey}`;
  }

  const results: DatasetTestCaseResult[] = [];
  let passedCount = 0;
  let totalTimeMs = 0;
  let overallVerdict: DatasetVerdict = "PASSED";
  let overallMessage = "All test cases passed.";

  for (const tc of testCases) {
    const start = Date.now();
    try {
      const res = await fetch(pistonUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          language: cfg.language,
          version: cfg.version,
          files: [{ name: cfg.fileName, content: code }],
          stdin: tc.input ?? "",
        }),
        signal: AbortSignal.timeout(15000),
      });
      const elapsed = Date.now() - start;
      totalTimeMs += elapsed;

      if (!res.ok) {
        overallVerdict = "SERVICE_UNAVAILABLE";
        overallMessage = formatRemoteHttpError(`Remote ${cfg.language} compiler`, res.status);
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
        compile?: { code?: number; stderr?: string; output?: string };
        run?: { code?: number; stdout?: string; stderr?: string };
      };

      if (data.compile && data.compile.code !== 0) {
        overallVerdict = "COMPILE_ERROR";
        overallMessage = (data.compile.stderr || data.compile.output || "Compilation failed").slice(0, 500);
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

      if (data.run && data.run.code !== 0) {
        const errMsg = (data.run.stderr || `Exited with status ${data.run.code}`).slice(0, 500);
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

      const actual = normalizeOutput(data.run?.stdout ?? "");
      const expected = normalizeOutput(tc.expectedOutput ?? "");
      const passed = actual === expected;

      if (passed) {
        passedCount++;
      } else if (overallVerdict === "PASSED") {
        overallVerdict = "WRONG_ANSWER";
        overallMessage = "Output did not match expected result.";
      }

      results.push({
        testCaseId: tc.id,
        passed,
        verdict: passed ? "PASSED" : "WRONG_ANSWER",
        actualOutput: tc.isHidden ? undefined : actual,
        expectedOutput: tc.isHidden ? undefined : expected,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
    } catch (err: any) {
      const elapsed = Date.now() - start;
      totalTimeMs += elapsed;
      overallVerdict = "SERVICE_UNAVAILABLE";
      overallMessage = err?.message || `Remote ${cfg.language} execution failed.`;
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

async function runWithGemini(
  langKey: string,
  code: string,
  testCases: DatasetTestCaseInput[]
): Promise<DatasetExecutionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return runWithPiston(langKey, code, testCases);
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.AI_MODEL?.trim() || "gemini-3.8-flash";
  const results: DatasetTestCaseResult[] = [];
  let passedCount = 0;
  let totalTimeMs = 0;
  let overallVerdict: DatasetVerdict = "PASSED";
  let overallMessage = "All test cases passed.";

  const start = Date.now();
  try {
    const tcPayload = testCases.map((tc, i) => ({
      index: i,
      input: tc.input ?? "",
      expectedOutput: tc.expectedOutput ?? "",
    }));

    const prompt = `You are a strict ${langKey} compiler and test-case judge.
Evaluate the following ${langKey} code against each test case.
If the code has syntax/compilation errors or is an empty/unimplemented stub (like \`// Write your solution here\` or \`pass\`), mark verdict as COMPILE_ERROR or WRONG_ANSWER.
Only mark passed=true if the logic genuinely produces the exact expectedOutput for that input.

Code (${langKey}):
\`\`\`
${code.slice(0, 8000)}
\`\`\`

Test cases:
${JSON.stringify(tcPayload)}

Return ONLY JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            compileError: { type: Type.STRING, nullable: true },
            results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  index: { type: Type.INTEGER },
                  passed: { type: Type.BOOLEAN },
                  actualOutput: { type: Type.STRING },
                  error: { type: Type.STRING, nullable: true },
                },
                required: ["index", "passed", "actualOutput"],
              },
            },
          },
          required: ["results"],
        },
      },
    });

    const elapsed = Date.now() - start;
    totalTimeMs = elapsed;
    const parsed = JSON.parse(response.text || "{}") as {
      compileError?: string | null;
      results?: Array<{ index: number; passed: boolean; actualOutput: string; error?: string | null }>;
    };

    if (parsed.compileError) {
      return {
        verdict: "COMPILE_ERROR",
        passedCount: 0,
        totalCount: testCases.length,
        message: parsed.compileError.slice(0, 500),
        executionTimeMs: elapsed,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          verdict: "COMPILE_ERROR",
          error: tc.isHidden ? "Compilation error on hidden test case." : parsed.compileError!.slice(0, 500),
          executionTimeMs: elapsed,
          isHidden: tc.isHidden,
        })),
      };
    }

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const r = parsed.results?.find((x) => x.index === i);
      const passed = Boolean(r?.passed);
      if (passed) {
        passedCount++;
      } else if (overallVerdict === "PASSED") {
        overallVerdict = r?.error ? "RUNTIME_ERROR" : "WRONG_ANSWER";
        overallMessage = r?.error || "Output did not match expected result.";
      }
      results.push({
        testCaseId: tc.id,
        passed,
        verdict: passed ? "PASSED" : r?.error ? "RUNTIME_ERROR" : "WRONG_ANSWER",
        actualOutput: tc.isHidden ? undefined : (r?.actualOutput ?? ""),
        expectedOutput: tc.isHidden ? undefined : (tc.expectedOutput ?? ""),
        error: r?.error || undefined,
        executionTimeMs: elapsed,
        isHidden: tc.isHidden,
      });
    }

    return {
      verdict: overallVerdict,
      passedCount,
      totalCount: testCases.length,
      message: overallMessage,
      executionTimeMs: totalTimeMs,
      results,
    };
  } catch (err: any) {
    return {
      verdict: "SERVICE_UNAVAILABLE",
      passedCount: 0,
      totalCount: testCases.length,
      message: err?.message || "Gemini evaluation failed.",
      executionTimeMs: Date.now() - start,
      results: testCases.map((tc) => ({
        testCaseId: tc.id,
        passed: false,
        verdict: "SERVICE_UNAVAILABLE",
        error: err?.message || "Gemini evaluation failed.",
        isHidden: tc.isHidden,
      })),
    };
  }
}

  if (!baseUrl) {
    const langUpper = problem.language.toUpperCase();
    if (langUpper === "CPP") {
      return runCppWithWandbox(code, testCases);
    }
    if (langUpper === "JAVA" || langUpper === "PYTHON" || langUpper === "C") {
      if (process.env.GEMINI_API_KEY?.trim()) {
        return runWithGemini(langUpper, code, testCases);
      }
      return runWithPiston(langUpper, code, testCases);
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
        signal: AbortSignal.timeout(30000),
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
