import pkg from "@prisma/client";

const { PrismaClient } = pkg;

const STARTERS: Record<
  number,
  { java: string; python: string; c: string }
> = {
  1: {
    java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def twoSum(nums, target):\n    pass`,
    c: `int* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n    // Write your solution here\n}`,
  },
  2: {
    java: `class Solution {\n    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {\n        // Write your solution here\n    }\n}`,
    python: `def addTwoNumbers(l1, l2):\n    pass`,
    c: `struct ListNode* addTwoNumbers(struct ListNode* l1, struct ListNode* l2) {\n    // Write your solution here\n}`,
  },
  3: {
    java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def lengthOfLongestSubstring(s):\n    pass`,
    c: `int lengthOfLongestSubstring(char* s) {\n    // Write your solution here\n}`,
  },
  4: {
    java: `class Solution {\n    public double findMedianSortedArrays(int[] a, int[] b) {\n        // Write your solution here\n    }\n}`,
    python: `def findMedianSortedArrays(a, b):\n    pass`,
    c: `double findMedianSortedArrays(int* a, int m, int* b, int n) {\n    // Write your solution here\n}`,
  },
  5: {
    java: `class Solution {\n    public String longestPalindrome(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def longestPalindrome(s):\n    pass`,
    c: `char* longestPalindrome(char* s) {\n    // Write your solution here\n}`,
  },
  6: {
    java: `class Solution {\n    public String convert(String s, int numRows) {\n        // Write your solution here\n    }\n}`,
    python: `def convert(s, numRows):\n    pass`,
    c: `char* convert(char* s, int numRows) {\n    // Write your solution here\n}`,
  },
  7: {
    java: `class Solution {\n    public int reverse(int x) {\n        // Write your solution here\n    }\n}`,
    python: `def reverse(x):\n    pass`,
    c: `int reverse(int x) {\n    // Write your solution here\n}`,
  },
  8: {
    java: `class Solution {\n    public int myAtoi(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def myAtoi(s):\n    pass`,
    c: `int myAtoi(char* s) {\n    // Write your solution here\n}`,
  },
  9: {
    java: `class Solution {\n    public boolean isPalindrome(int x) {\n        // Write your solution here\n    }\n}`,
    python: `def isPalindrome(x):\n    pass`,
    c: `bool isPalindrome(int x) {\n    // Write your solution here\n}`,
  },
  10: {
    java: `class Solution {\n    public boolean isMatch(String s, String p) {\n        // Write your solution here\n    }\n}`,
    python: `def isMatch(s, p):\n    pass`,
    c: `bool isMatch(char* s, char* p) {\n    // Write your solution here\n}`,
  },
  11: {
    java: `class Solution {\n    public int maxArea(int[] h) {\n        // Write your solution here\n    }\n}`,
    python: `def maxArea(h):\n    pass`,
    c: `int maxArea(int* h, int n) {\n    // Write your solution here\n}`,
  },
  12: {
    java: `class Solution {\n    public String intToRoman(int num) {\n        // Write your solution here\n    }\n}`,
    python: `def intToRoman(num):\n    pass`,
    c: `char* intToRoman(int num) {\n    // Write your solution here\n}`,
  },
  13: {
    java: `class Solution {\n    public int romanToInt(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def romanToInt(s):\n    pass`,
    c: `int romanToInt(char* s) {\n    // Write your solution here\n}`,
  },
  14: {
    java: `class Solution {\n    public String longestCommonPrefix(String[] strs) {\n        // Write your solution here\n    }\n}`,
    python: `def longestCommonPrefix(strs):\n    pass`,
    c: `char* longestCommonPrefix(char** strs, int strsSize) {\n    // Write your solution here\n}`,
  },
  15: {
    java: `class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def threeSum(nums):\n    pass`,
    c: `int** threeSum(int* nums, int n, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  16: {
    java: `class Solution {\n    public int threeSumClosest(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def threeSumClosest(nums, target):\n    pass`,
    c: `int threeSumClosest(int* nums, int n, int target) {\n    // Write your solution here\n}`,
  },
  17: {
    java: `class Solution {\n    public List<String> letterCombinations(String digits) {\n        // Write your solution here\n    }\n}`,
    python: `def letterCombinations(digits):\n    pass`,
    c: `char** letterCombinations(char* digits, int* returnSize) {\n    // Write your solution here\n}`,
  },
  18: {
    java: `class Solution {\n    public List<List<Integer>> fourSum(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def fourSum(nums, target):\n    pass`,
    c: `int** fourSum(int* nums, int n, int target, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  19: {
    java: `class Solution {\n    public ListNode removeNthFromEnd(ListNode head, int n) {\n        // Write your solution here\n    }\n}`,
    python: `def removeNthFromEnd(head, n):\n    pass`,
    c: `struct ListNode* removeNthFromEnd(struct ListNode* head, int n) {\n    // Write your solution here\n}`,
  },
  20: {
    java: `class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def isValid(s):\n    pass`,
    c: `bool isValid(char* s) {\n    // Write your solution here\n}`,
  },
  21: {
    java: `class Solution {\n    public ListNode mergeTwoLists(ListNode a, ListNode b) {\n        // Write your solution here\n    }\n}`,
    python: `def mergeTwoLists(a, b):\n    pass`,
    c: `struct ListNode* mergeTwoLists(struct ListNode* a, struct ListNode* b) {\n    // Write your solution here\n}`,
  },
  22: {
    java: `class Solution {\n    public List<String> generateParenthesis(int n) {\n        // Write your solution here\n    }\n}`,
    python: `def generateParenthesis(n):\n    pass`,
    c: `char** generateParenthesis(int n, int* returnSize) {\n    // Write your solution here\n}`,
  },
  23: {
    java: `class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        // Write your solution here\n    }\n}`,
    python: `def mergeKLists(lists):\n    pass`,
    c: `struct ListNode* mergeKLists(struct ListNode** lists, int listsSize) {\n    // Write your solution here\n}`,
  },
  24: {
    java: `class Solution {\n    public ListNode swapPairs(ListNode head) {\n        // Write your solution here\n    }\n}`,
    python: `def swapPairs(head):\n    pass`,
    c: `struct ListNode* swapPairs(struct ListNode* head) {\n    // Write your solution here\n}`,
  },
  25: {
    java: `class Solution {\n    public ListNode reverseKGroup(ListNode head, int k) {\n        // Write your solution here\n    }\n}`,
    python: `def reverseKGroup(head, k):\n    pass`,
    c: `struct ListNode* reverseKGroup(struct ListNode* head, int k) {\n    // Write your solution here\n}`,
  },
  26: {
    java: `class Solution {\n    public int removeDuplicates(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def removeDuplicates(nums):\n    pass`,
    c: `int removeDuplicates(int* nums, int numsSize) {\n    // Write your solution here\n}`,
  },
  27: {
    java: `class Solution {\n    public int removeElement(int[] nums, int val) {\n        // Write your solution here\n    }\n}`,
    python: `def removeElement(nums, val):\n    pass`,
    c: `int removeElement(int* nums, int numsSize, int val) {\n    // Write your solution here\n}`,
  },
  28: {
    java: `class Solution {\n    public int strStr(String haystack, String needle) {\n        // Write your solution here\n    }\n}`,
    python: `def strStr(haystack, needle):\n    pass`,
    c: `int strStr(char* haystack, char* needle) {\n    // Write your solution here\n}`,
  },
  29: {
    java: `class Solution {\n    public int divide(int dividend, int divisor) {\n        // Write your solution here\n    }\n}`,
    python: `def divide(dividend, divisor):\n    pass`,
    c: `int divide(int dividend, int divisor) {\n    // Write your solution here\n}`,
  },
  30: {
    java: `class Solution {\n    public List<Integer> findSubstring(String s, String[] words) {\n        // Write your solution here\n    }\n}`,
    python: `def findSubstring(s, words):\n    pass`,
    c: `int* findSubstring(char* s, char** words, int wordsSize, int* returnSize) {\n    // Write your solution here\n}`,
  },
  31: {
    java: `class Solution {\n    public void nextPermutation(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def nextPermutation(nums):\n    pass`,
    c: `void nextPermutation(int* nums, int numsSize) {\n    // Write your solution here\n}`,
  },
  32: {
    java: `class Solution {\n    public int longestValidParentheses(String s) {\n        // Write your solution here\n    }\n}`,
    python: `def longestValidParentheses(s):\n    pass`,
    c: `int longestValidParentheses(char* s) {\n    // Write your solution here\n}`,
  },
  33: {
    java: `class Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def search(nums, target):\n    pass`,
    c: `int search(int* nums, int numsSize, int target) {\n    // Write your solution here\n}`,
  },
  34: {
    java: `class Solution {\n    public int[] searchRange(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def searchRange(nums, target):\n    pass`,
    c: `int* searchRange(int* nums, int numsSize, int target, int* returnSize) {\n    // Write your solution here\n}`,
  },
  35: {
    java: `class Solution {\n    public int searchInsert(int[] nums, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def searchInsert(nums, target):\n    pass`,
    c: `int searchInsert(int* nums, int numsSize, int target) {\n    // Write your solution here\n}`,
  },
  36: {
    java: `class Solution {\n    public boolean isValidSudoku(char[][] board) {\n        // Write your solution here\n    }\n}`,
    python: `def isValidSudoku(board):\n    pass`,
    c: `bool isValidSudoku(char** board, int boardSize, int* boardColSize) {\n    // Write your solution here\n}`,
  },
  37: {
    java: `class Solution {\n    public void solveSudoku(char[][] board) {\n        // Write your solution here\n    }\n}`,
    python: `def solveSudoku(board):\n    pass`,
    c: `void solveSudoku(char** board, int boardSize, int* boardColSize) {\n    // Write your solution here\n}`,
  },
  38: {
    java: `class Solution {\n    public String countAndSay(int n) {\n        // Write your solution here\n    }\n}`,
    python: `def countAndSay(n):\n    pass`,
    c: `char* countAndSay(int n) {\n    // Write your solution here\n}`,
  },
  39: {
    java: `class Solution {\n    public List<List<Integer>> combinationSum(int[] candidates, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def combinationSum(candidates, target):\n    pass`,
    c: `int** combinationSum(int* candidates, int n, int target, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  40: {
    java: `class Solution {\n    public List<List<Integer>> combinationSum2(int[] candidates, int target) {\n        // Write your solution here\n    }\n}`,
    python: `def combinationSum2(candidates, target):\n    pass`,
    c: `int** combinationSum2(int* candidates, int n, int target, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  41: {
    java: `class Solution {\n    public int firstMissingPositive(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def firstMissingPositive(nums):\n    pass`,
    c: `int firstMissingPositive(int* nums, int numsSize) {\n    // Write your solution here\n}`,
  },
  42: {
    java: `class Solution {\n    public int trap(int[] height) {\n        // Write your solution here\n    }\n}`,
    python: `def trap(height):\n    pass`,
    c: `int trap(int* height, int heightSize) {\n    // Write your solution here\n}`,
  },
  43: {
    java: `class Solution {\n    public String multiply(String a, String b) {\n        // Write your solution here\n    }\n}`,
    python: `def multiply(num1, num2):\n    pass`,
    c: `char* multiply(char* num1, char* num2) {\n    // Write your solution here\n}`,
  },
  44: {
    java: `class Solution {\n    public boolean isMatch(String s, String p) {\n        // Write your solution here\n    }\n}`,
    python: `def isMatch(s, p):\n    pass`,
    c: `bool isMatch(char* s, char* p) {\n    // Write your solution here\n}`,
  },
  45: {
    java: `class Solution {\n    public int jump(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def jump(nums):\n    pass`,
    c: `int jump(int* nums, int numsSize) {\n    // Write your solution here\n}`,
  },
  46: {
    java: `class Solution {\n    public List<List<Integer>> permute(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def permute(nums):\n    pass`,
    c: `int** permute(int* nums, int n, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  47: {
    java: `class Solution {\n    public List<List<Integer>> permuteUnique(int[] nums) {\n        // Write your solution here\n    }\n}`,
    python: `def permuteUnique(nums):\n    pass`,
    c: `int** permuteUnique(int* nums, int n, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  48: {
    java: `class Solution {\n    public void rotate(int[][] matrix) {\n        // Write your solution here\n    }\n}`,
    python: `def rotate(matrix):\n    pass`,
    c: `void rotate(int** matrix, int matrixSize, int* matrixColSize) {\n    // Write your solution here\n}`,
  },
  49: {
    java: `class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Write your solution here\n    }\n}`,
    python: `def groupAnagrams(strs):\n    pass`,
    c: `char*** groupAnagrams(char** strs, int strsSize, int* returnSize, int** returnColumnSizes) {\n    // Write your solution here\n}`,
  },
  50: {
    java: `class Solution {\n    public double myPow(double x, int n) {\n        // Write your solution here\n    }\n}`,
    python: `def myPow(x, n):\n    pass`,
    c: `double myPow(double x, int n) {\n    // Write your solution here\n}`,
  },
};

async function main() {
  const prisma = new PrismaClient();
  try {
    let updated = 0;
    for (let id = 1; id <= 50; id++) {
      const s = STARTERS[id];
      if (!s) continue;
      await prisma.codingProblem.updateMany({
        where: { slug: `lc-${id}` },
        data: {
          javaStarter: s.java,
          pythonStarter: s.python,
          cStarter: s.c,
        },
      });
      updated++;
    }
    console.log(`Updated ${updated} problems (1-50) with Java, Python 3, and C starters!`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
