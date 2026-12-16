import { SkillLearningContent } from './types';

export const algorithmsData: SkillLearningContent = {
  skill: 'Algorithms',
  whatItIs:
    'An algorithm is a finite sequence of steps that turns an input into a correct output. Placement coding rounds mostly test whether you can pick an approach that is both correct and fast enough.',
  howItWorks: {
    summary: 'Speed is measured with Big O, which describes how work grows as the input size n grows.',
    table: {
      headers: ['Complexity', 'Meaning', 'Example', 'Steps for n = 1,024 (approx.)'],
      rows: [
        ['O(1)', 'Constant', 'Array index', '1'],
        ['O(log n)', 'Halves each step', 'Binary search', '10'],
        ['O(n)', 'One pass', 'Linear search', '1,024'],
        ['O(n log n)', 'Divide and merge', 'Merge sort', '10,240'],
        ['O(n²)', 'Nested loops', 'Bubble sort', '1,048,576'],
      ],
    },
    keyPoints: [
      'Divide and conquer: split the problem, solve the parts, combine them',
      'Two pointers: move two indexes through data, often after sorting',
      'Sliding window: keep a moving range instead of recomputing it',
      'Greedy: take the best local choice when that provably gives the best total',
      'Dynamic programming: store answers to smaller problems and reuse them',
    ],
    exampleLabel: 'Example, binary search',
    exampleCode: `def search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1  # discard the left half
        else:
            hi = mid - 1  # discard the right half
    return -1`,
  },
  lessons: [
    {
      title: 'Lesson 1: How to approach any problem',
      summary:
        'Most students fail coding rounds because they start typing before they understand the question. A fixed routine prevents this. It is like planning a train journey: you check where you start, where you must reach and how much time you have before choosing the train.',
      details: [
        '1. Restate the problem in one sentence of your own.',
        '2. Write down the input, the output and the limits on size.',
        '3. Solve one small example by hand and notice what you did.',
        '4. Think of the brute-force solution first, even if it is slow.',
        '5. Find the repeated or wasted work in it and remove that.',
        '6. Code it, then test the edge cases: empty input, one element, duplicates, negatives, the largest size.',
      ],
      codeBlocks: [
        {
          label: 'Brute force: find whether any two numbers in a list add up to a target (O(n²) time, O(1) space)',
          code: `def has_pair_slow(a, target):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == target:
                return True
    return False`,
        },
        {
          label: 'Optimised: remember what we have seen in one pass (O(n) average time, O(n) space)',
          code: `def has_pair(a, target):
    seen = set()
    for x in a:
        if target - x in seen:
            return True
        seen.add(x)
    return False

print(has_pair([8, 3, 5, 1], 6))   # True  (5 + 1)
print(has_pair([8, 3], 6))         # False (3 cannot be used twice)`,
          note: 'Trading memory for speed is one of the most common moves in algorithms.',
        },
      ],
      commonMistakes: [
        'Ignoring the input limits, which usually tell you the intended complexity',
        'Testing only the sample given in the question',
        'Jumping to a clever technique when a simple loop is fast enough',
      ],
    },
    {
      title: 'Lesson 2: Time and space complexity in depth',
      summary:
        'Complexity counts how the number of operations or the amount of memory grows with input size. It ignores constants, because growth is what decides whether code survives a large input. Space complexity counts extra memory, including the recursion stack: a recursive function that goes n calls deep uses O(n) space even if it creates no lists.',
      details: [
        'Statements one after another add: O(n) + O(n) is O(n).',
        'Loops inside loops multiply: a loop of n inside a loop of n is O(n²).',
        'Keep only the largest term: O(n² + n) is O(n²).',
        'A loop that halves or doubles its variable is O(log n).',
        'Different inputs get different letters: looping over list A and then list B is O(a + b).',
        'A million items need only 19 halvings. That is why logarithmic algorithms feel instant.',
      ],
      tables: [
        {
          caption: 'Rough guides for a typical time limit of one or two seconds',
          headers: ['Input size n', 'Usually acceptable'],
          rows: [
            ['Up to 10', 'O(n!)'],
            ['Up to 20', 'O(2ⁿ)'],
            ['Up to 500', 'O(n³)'],
            ['Up to 5,000', 'O(n²)'],
            ['Up to 1,000,000', 'O(n) or O(n log n)'],
            ['Larger', 'O(log n) or O(1)'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `def count_halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

print(count_halvings(16))      # 4
print(count_halvings(1024))    # 10
print(count_halvings(10**6))   # 19`,
        },
      ],
      commonMistakes: [
        'Calling x in my_list inside a loop and forgetting that it is itself O(n)',
        'Building a string with repeated concatenation in a large loop, which can become O(n²)',
        'Quoting the best case when the interviewer asked for the worst case',
      ],
    },
    {
      title: 'Lesson 3: Recursion and backtracking',
      summary:
        'A recursive function solves a problem by calling itself on a smaller version. It needs a base case that stops it and a recursive case that moves toward the base case. Think of standing in a long queue and wanting to know your position: you ask the person ahead for theirs, they ask the person ahead of them, and the first person answers 1. The answers then travel back, each adding one.',
      details: [
        'The factorial(5) calls stack up as 5 × f(4), 4 × f(3), 3 × f(2), 2 × f(1), then unwind as 2, 6, 24, 120.',
        'Backtracking is recursion that tries a choice, explores it, then undoes it to try the next one. It generates permutations, solves Sudoku and solves N-Queens.',
        'In subsets, each item is either in or out, so n items give 2ⁿ subsets.',
      ],
      codeBlocks: [
        {
          label: 'Factorial',
          code: `def factorial(n):
    if n <= 1:               # base case
        return 1
    return n * factorial(n - 1)  # recursive case

print(factorial(5))  # 120`,
        },
        {
          label: 'Subsets via backtracking',
          code: `def subsets(items):
    result, current = [], []

    def explore(i):
        if i == len(items):
            result.append(current[:])   # save a copy
            return
        current.append(items[i])        # choose
        explore(i + 1)                  # explore
        current.pop()                   # undo
        explore(i + 1)                  # explore without it

    explore(0)
    return result

print(subsets([1, 2, 3]))
# [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]`,
        },
      ],
      commonMistakes: [
        'A missing base case, which ends in a stack overflow or RecursionError',
        'Appending current instead of a copy, so every saved answer changes later',
        'Forgetting the undo step in backtracking',
      ],
    },
    {
      title: 'Lesson 4: Searching, and binary search on the answer',
      summary:
        'Linear search checks items one by one and works on any list. Binary search discards half the remaining items at each step and needs sorted data. Binary search also works on a range of possible answers, as long as the answers go from impossible to possible only once.',
      tables: [
        {
          caption: 'Trace a search for 23 in [4, 9, 15, 23, 31, 42, 57]',
          headers: ['Step', 'lo', 'hi', 'mid', 'Value at mid', 'Action'],
          rows: [['1', '0', '6', '3', '23', 'Found']],
        },
        {
          caption: 'Search for 42 in the same list',
          headers: ['Step', 'lo', 'hi', 'mid', 'Value at mid', 'Action'],
          rows: [
            ['1', '0', '6', '3', '23', 'Too small, lo = 4'],
            ['2', '4', '6', '5', '42', 'Found'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Lower bound: first position where a value could be inserted',
          code: `def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(lower_bound([1, 3, 3, 3, 8], 3))  # 1
print(lower_bound([1, 3, 3, 3, 8], 5))  # 4`,
        },
        {
          label: 'Binary search on the answer: integer square root (largest m with m × m ≤ n)',
          code: `def int_sqrt(n):
    lo, hi, best = 0, n, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= n:
            best, lo = mid, mid + 1
        else:
            hi = mid - 1
    return best

print(int_sqrt(50))  # 7`,
        },
      ],
      commonMistakes: [
        'Running binary search on unsorted data',
        'Writing lo = mid in a loop that uses lo <= hi, which can loop forever',
        'In C, C++ or Java, computing (lo + hi) / 2 on huge indexes. Use lo + (hi - lo) / 2 to avoid overflow',
      ],
    },
    {
      title: 'Lesson 5: Sorting algorithms',
      summary:
        'Sorting is asked in interviews because each algorithm teaches a different idea. A stable sort keeps equal items in their original order — that matters when you sort students by marks after already sorting them by name. Insertion sort works the way people arrange playing cards: take the next card and slide it left into place. Quicksort picks a pivot and splits the values into smaller, equal and larger.',
      tables: [
        {
          headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Extra space', 'Stable'],
          rows: [
            ['Bubble (with early exit)', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
            ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'No'],
            ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
            ['Merge', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
            ['Quick', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n) average', 'No'],
            ['Heap', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Insertion sort',
          code: `def insertion_sort(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a

print(insertion_sort([7, 2, 9, 4]))  # [2, 4, 7, 9]`,
        },
        {
          label: 'Quicksort (short version; production versions partition in place)',
          code: `def quick_sort(a):
    if len(a) <= 1:
        return a
    p = a[len(a) // 2]
    left = [x for x in a if x < p]
    mid = [x for x in a if x == p]
    right = [x for x in a if x > p]
    return quick_sort(left) + mid + quick_sort(right)

print(quick_sort([10, 3, 8, 3, 1]))  # [1, 3, 3, 8, 10]`,
        },
      ],
      commonMistakes: [
        'Writing a sort by hand in a contest when the built-in sort is allowed',
        'Claiming quicksort is always O(n log n)',
        'Forgetting that sorting changes the original indexes, which some questions need',
      ],
    },
    {
      title: 'Lesson 6: Two pointers and sliding window',
      summary:
        'Both techniques replace a nested loop with two indexes that each move across the data once, turning many O(n²) solutions into O(n). Two pointers from opposite ends suit sorted data: if the sum is too small, move the left pointer right; if too large, move the right pointer left. A sliding window handles questions about a continuous part of an array or string — like looking at a street through a train window: as one house enters the view, another leaves.',
      codeBlocks: [
        {
          label: 'Two pointers from opposite ends',
          code: `def pair_sum(a, target):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == target:
            return (a[i], a[j])
        if s < target:
            i += 1
        else:
            j -= 1
    return None

print(pair_sum([1, 4, 6, 8, 11], 14))  # (6, 8)`,
        },
        {
          label: 'Fixed-size sliding window: best total of any k consecutive days',
          code: `def best_k_days(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]  # add the new day, drop the old one
        best = max(best, window)
    return best

print(best_k_days([2, 1, 5, 1, 3, 2], 3))  # 9`,
        },
        {
          label: 'Variable-size window: shortest stretch of positive numbers reaching a target sum (still O(n))',
          code: `def shortest_reach(a, target):
    left = total = 0
    best = None
    for right, x in enumerate(a):
        total += x
        while total >= target:
            length = right - left + 1
            best = length if best is None else min(best, length)
            total -= a[left]
            left += 1
    return best

print(shortest_reach([2, 3, 1, 2, 4, 3], 7))  # 2 ([4, 3])`,
          note: 'There is a loop inside a loop here, yet it is O(n), because left moves at most n times in total.',
        },
      ],
      commonMistakes: [
        'Using opposite-end pointers on unsorted data',
        'Using a shrinking sum window when the array has negative numbers, where it is not valid',
        'Off-by-one errors in the window length, which is right - left + 1',
      ],
    },
    {
      title: 'Lesson 7: Greedy algorithms',
      summary:
        'A greedy algorithm makes the choice that looks best right now and never goes back. It is fast and short, but it is correct only for some problems, so you need a reason to trust it. Well-known greedy algorithms include Dijkstra’s shortest path (non-negative weights), Kruskal’s and Prim’s minimum spanning trees, and Huffman coding.',
      details: [
        'Counterexample test: With coins of 1, 3 and 4, make 6. Greedy takes 4, then 1, then 1 (three coins). The best answer is 3 + 3 (two coins).',
        'Practical test: before coding a greedy solution, spend one minute trying to build a small input that breaks it. If you find one, you probably need dynamic programming.',
      ],
      codeBlocks: [
        {
          label: 'Activity selection: pick the activity that finishes earliest',
          code: `def max_activities(intervals):
    intervals.sort(key=lambda t: t[1])
    chosen, end = [], float('-inf')
    for start, finish in intervals:
        if start >= end:
            chosen.append((start, finish))
            end = finish
    return chosen

print(max_activities([(1, 4), (3, 5), (0, 6), (5, 7), (8, 9)]))
# [(1, 4), (5, 7), (8, 9)]`,
        },
      ],
      commonMistakes: [
        'Sorting by the wrong key, such as start time or duration in the activity problem',
        'Assuming greedy is correct because it passed the sample tests',
      ],
    },
    {
      title: 'Lesson 8: Dynamic programming',
      summary:
        'Dynamic programming applies when a problem breaks into smaller problems that repeat, and the best answer is built from the best answers to those smaller problems. You solve each one once and store the result. It is like keeping rough work in an exam: if question 5 needs the value you computed in question 2, you read it from your sheet instead of calculating it again.',
      details: [
        'Use these four questions for any DP problem:',
        '1. State: what does dp[i] mean, in words?',
        '2. Transition: how is dp[i] built from earlier states?',
        '3. Base case: which states do you know without computing?',
        '4. Answer: which state holds the final result?',
      ],
      codeBlocks: [
        {
          label: 'Memoisation (top-down) vs Tabulation (bottom-up) for Fibonacci',
          code: `from functools import lru_cache

# Memoisation: top-down, recursion plus a cache
@lru_cache(maxsize=None)
def fib_memo(n):
    return n if n < 2 else fib_memo(n - 1) + fib_memo(n - 2)

# Tabulation: bottom-up, a loop
def fib_tab(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print(fib_memo(50))  # 12586269025
print(fib_tab(50))   # 12586269025`,
        },
        {
          label: 'House Robber: cannot rob two neighbouring houses',
          code: `def rob(houses):
    skip_prev, best = 0, 0
    for money in houses:
        skip_prev, best = best, max(best, skip_prev + money)
    return best

print(rob([2, 7, 9, 3, 1]))  # 12 (2 + 9 + 1)`,
        },
        {
          label: '2D DP: Longest Common Subsequence (LCS)',
          code: `def lcs(x, y):
    dp = [[0] * (len(y) + 1) for _ in range(len(x) + 1)]
    for i in range(1, len(x) + 1):
        for j in range(1, len(y) + 1):
            if x[i - 1] == y[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

print(lcs("abcde", "ace"))  # 3`,
        },
      ],
      commonMistakes: [
        'Writing code before being able to say what dp[i] means',
        'Creating a 2D table with [[0] * m] * n in Python, which makes every row the same list',
        'Getting the loop order wrong, so a state is read before it is computed',
      ],
    },
    {
      title: 'Lesson 9: Graph algorithms',
      summary:
        'A graph is a set of nodes connected by edges (cities and roads, people and friendships, web pages and links), usually stored as an adjacency list. Breadth-first search (BFS) explores level by level using a queue and finds the path with the fewest edges in an unweighted graph. Depth-first search (DFS) goes as deep as possible first and suits connectivity and cycle questions. When edges have different non-negative costs, use Dijkstra’s algorithm with a min-heap.',
      details: [
        'Both BFS and DFS take O(V + E), where V is the number of nodes and E the number of edges.',
        'Dijkstra with a binary heap takes O((V + E) log V).',
      ],
      codeBlocks: [
        {
          label: 'BFS shortest distance & DFS traversal',
          code: `from collections import deque

graph = {'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': ['E'], 'E': []}

def bfs_distance(graph, start):
    dist = {start: 0}
    q = deque([start])
    while q:
        node = q.popleft()
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                q.append(nxt)
    return dist

def dfs(graph, node, seen=None):
    if seen is None:
        seen = []
    seen.append(node)
    for nxt in graph[node]:
        if nxt not in seen:
            dfs(graph, nxt, seen)
    return seen

print(bfs_distance(graph, 'A'))  # {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 3}
print(dfs(graph, 'A'))           # ['A', 'B', 'D', 'E', 'C']`,
        },
        {
          label: "Dijkstra's shortest path",
          code: `import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, w in graph[node]:
            nd = d + w
            if nd < dist.get(nxt, float('inf')):
                dist[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return dist

roads = {'A': [('B', 4), ('C', 1)], 'B': [('D', 1)], 'C': [('B', 2)], 'D': []}
print(dijkstra(roads, 'A'))  # {'A': 0, 'B': 3, 'C': 1, 'D': 4}`,
        },
      ],
      commonMistakes: [
        'Forgetting the visited set, which loops forever on a cycle',
        'Using BFS for shortest paths when edges have different weights',
        'Using Dijkstra when some edge weights are negative. Use Bellman-Ford instead',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'What is divide and conquer?',
      a: 'Splitting a problem into independent smaller problems, solving each and combining the results. Merge sort is the standard example.',
    },
    {
      q: 'Memoisation or tabulation?',
      a: 'Memoisation computes only the states that are needed but uses the call stack. Tabulation avoids recursion and is often easier to optimise for memory.',
    },
    {
      q: 'What is amortised complexity?',
      a: 'The average cost per operation over a long sequence. Appending to a dynamic array is amortised O(1) even though an occasional resize is O(n).',
    },
    {
      q: 'What is an in-place algorithm?',
      a: 'One that needs only a small amount of memory beyond the input itself.',
    },
    {
      q: 'How do you find a duplicate in an array quickly?',
      a: 'Keep a hash set of seen values for O(n) average time, or sort first for O(n log n) time.',
    },
    {
      q: 'Why is comparison sorting at least O(n log n)?',
      a: 'There are n! possible orderings and each comparison has two outcomes, so about log2(n!) comparisons are needed, which grows as n log n.',
    },
    {
      q: 'What is a topological sort?',
      a: 'An ordering of a directed acyclic graph where every edge points forward, such as ordering courses by their prerequisites.',
    },
    {
      q: 'What is the difference between P and NP?',
      a: 'P problems can be solved in polynomial time. NP problems have solutions that can be verified in polynomial time. Whether the two classes are equal is unknown.',
    },
    {
      q: 'How do you detect a cycle in a directed graph?',
      a: 'Run DFS and track the nodes on the current path. Reaching one of them again means there is a cycle.',
    },
    {
      q: 'What do you do if you are stuck in an interview?',
      a: 'Say the brute force aloud, state its complexity and look for the repeated work. Interviewers score the reasoning as well as the final code.',
    },
  ],
  howChallengesAreSolved: [
    'Parcel Weight Search: binary search, O(log n), possible because the list is sorted.',
    'Exam Score Sorter: merge sort. Split in half, sort each half, merge by taking the smaller front value.',
    "Best Sales Streak: Kadane's algorithm. At each day, either extend the current streak or start a new one.",
    "Elevator Trips: sort, then try to pair the heaviest person with the lightest. If they don't fit, the heaviest goes alone.",
    'Longest Unique Playlist: sliding window. On a repeat, move the window start past the earlier copy.',
    'Staircase Painter: DP. ways(n) = ways(n-1) + ways(n-2) + ways(n-3).',
    'Toll Road Minimum: DP. Cost to reach a point = its toll + the cheaper of the previous two costs.',
    'Meeting Room Planner: greedy. Sort by end time and take each meeting that starts after the last one ended.',
    'Secret Message Shift: map a-z to 0-25, add k, take modulo 26 to wrap around.',
    'Coin Vending Machine: DP from 0 up to the amount. best(v) = 1 + min(best(v - coin)). Greedy fails here for coins like 1, 3, 4.',
  ],
  interviewQuestions: [
    {
      q: 'When does binary search fail?',
      a: 'When the data is not sorted or has no monotonic condition.',
    },
    {
      q: 'Greedy or DP?',
      a: 'Greedy commits to a choice and never revisits it. DP compares all useful choices.',
    },
    {
      q: 'Merge sort or quicksort?',
      a: 'Merge sort guarantees O(n log n) but needs O(n) extra space. Quicksort is in place but can degrade to O(n²).',
    },
  ],
};
