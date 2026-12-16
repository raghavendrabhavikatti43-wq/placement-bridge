import { SkillLearningContent } from './types';

export const mathematicsData: SkillLearningContent = {
  skill: 'Mathematics',
  whatItIs:
    'Programming mathematics is the number theory, counting and geometry that turns slow brute-force code into fast code. It also overlaps with the aptitude round of most placements.',
  howItWorks: {
    summary: 'Five mathematical ideas cover most coding and aptitude questions:',
    keyPoints: [
      'Primes: a composite n always has a factor no larger than √n, so checking up to √n is enough.',
      'GCD and LCM: Euclid’s rule is gcd(a, b) = gcd(b, a mod b), and lcm(a, b) = a × b / gcd(a, b).',
      'Modular arithmetic: take the remainder after each step to keep huge numbers small.',
      'Combinations: ways to choose r from n = n! / (r! × (n - r)!).',
      'Number bases: repeatedly divide by the base and read the remainders in reverse.',
    ],
    exampleLabel: 'Example, fast exponentiation in O(log b)',
    exampleCode: `def power(a, b, m):
    result = 1
    while b:
        if b & 1:                    # current bit is 1
            result = result * a % m
        a = a * a % m                # square the base
        b >>= 1                      # move to the next bit
    return result`,
  },
  lessons: [
    {
      title: 'Lesson 1: Divisibility and remainders',
      summary:
        'A number a divides b if b leaves no remainder when divided by a. The remainder operator % answers whether a number is even, wraps a clock around and picks out digits. Think of packing 29 students into vans of 8: you fill 29 // 8 = 3 vans and 29 % 8 = 5 students remain. Extracting digits uses % 10 to read the last digit and // 10 to drop it.',
      tables: [
        {
          caption: 'Quick divisibility rules, useful in aptitude rounds',
          headers: ['Divisible by', 'Rule', 'Example'],
          rows: [
            ['2', 'Last digit is even', '134'],
            ['3', 'Digit sum is divisible by 3', '471 (sum 12)'],
            ['4', 'Last two digits are divisible by 4', '916'],
            ['5', 'Last digit is 0 or 5', '835'],
            ['9', 'Digit sum is divisible by 9', '729 (sum 18)'],
            ['11', 'Alternating digit sum is divisible by 11', '2728 (8 - 2 + 7 - 2 = 11)'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `def reverse_number(n):
    rev = 0
    while n > 0:
        rev = rev * 10 + n % 10
        n //= 10
    return rev

print(reverse_number(48213))  # 31284
print(29 // 8, 29 % 8)        # 3 5`,
        },
      ],
      commonMistakes: [
        'Negative remainders differ by language: -7 % 3 is 2 in Python but -1 in C, C++ and Java',
        'Dividing or taking a remainder by zero',
      ],
    },
    {
      title: 'Lesson 2: Prime numbers and the sieve',
      summary:
        'A prime number has exactly two positive divisors: 1 and itself (2, 3, 5, 7, 11 are prime; 1 is not). To test one number, try divisors up to its square root. To find all primes up to N, use the Sieve of Eratosthenes: write out the numbers, then for each prime cross off all its multiples starting at p × p. The sieve runs in O(N log log N). Every integer above 1 is a unique product of primes (prime factorisation).',
      codeBlocks: [
        {
          label: 'Sieve of Eratosthenes',
          code: `def primes_up_to(n):
    if n < 2:
        return []
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
        p += 1
    return [i for i, ok in enumerate(is_prime) if ok]

print(primes_up_to(40))
# [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]`,
        },
        {
          label: 'Prime factorisation',
          code: `def factorise(n):
    factors, d = [], 2
    while d * d <= n:
        while n % d == 0:
            factors.append(d)
            n //= d
        d += 1
    if n > 1:
        factors.append(n)
    return factors

print(factorise(360))  # [2, 2, 2, 3, 3, 5]`,
        },
      ],
      commonMistakes: [
        'Treating 1 as prime',
        'Writing d * d < n instead of d * d <= n, which calls 49 prime',
        'Forgetting the leftover factor after the loop',
      ],
    },
    {
      title: 'Lesson 3: GCD and LCM',
      summary:
        'The greatest common divisor (GCD) is the largest number dividing both values; the least common multiple (LCM) is the smallest number both values divide into. If you have a 48 cm and an 18 cm ribbon and want equal pieces with no waste, the longest piece is the GCD (6 cm). If two buses leave every 12 and 18 minutes, they next leave together after the LCM (36 minutes). Euclid’s algorithm runs in O(log min(a, b)).',
      tables: [
        {
          caption: "Euclid's algorithm on (48, 18)",
          headers: ['Step', 'a', 'b', 'a % b'],
          rows: [
            ['1', '48', '18', '12'],
            ['2', '18', '12', '6'],
            ['3', '12', '6', '0'],
            ['4', '6', '0', 'GCD is 6'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a // gcd(a, b) * b

print(gcd(48, 18))  # 6
print(lcm(12, 18))  # 36

def simplify(num, den):
    g = gcd(num, den)
    return num // g, den // g

print(simplify(84, 126))  # (2, 3)`,
        },
      ],
      commonMistakes: [
        'Computing a * b before dividing, which can overflow in C, C++ or Java',
        'Checking every number down from min(a, b), which is far slower than Euclid',
      ],
    },
    {
      title: 'Lesson 4: Modular arithmetic',
      summary:
        'Modular arithmetic works with remainders after division by a fixed number m (like a 12-hour clock). Division has no direct rule; when m is prime and a is not a multiple of m, dividing by a means multiplying by a^(m-2) mod m (Fermat’s little theorem). For last-digit aptitude questions (like 7^103), powers of 7 cycle through 7, 9, 3, 1.',
      details: [
        '(a + b) mod m = ((a mod m) + (b mod m)) mod m',
        '(a - b) mod m = ((a mod m) - (b mod m) + m) mod m',
        '(a × b) mod m = ((a mod m) × (b mod m)) mod m',
      ],
      codeBlocks: [
        {
          code: `MOD = 1_000_000_007

def factorial_mod(n):
    result = 1
    for i in range(2, n + 1):
        result = result * i % MOD
    return result

print(factorial_mod(5))                 # 120
inverse_of_3 = pow(3, MOD - 2, MOD)
print(12 * inverse_of_3 % MOD)          # 4 (12 / 3)
print(pow(7, 103, 10))                  # 3`,
        },
      ],
      commonMistakes: [
        'Applying the modulus only at the end, after the value has already overflowed',
        'Using / for division under a modulus',
        'Forgetting to add m after a subtraction in languages where % can be negative',
      ],
    },
    {
      title: 'Lesson 5: Permutations and combinations',
      summary:
        'The multiplication principle comes first: 3 shirts and 4 trousers give 3 × 4 = 12 outfits. A permutation counts arrangements where order matters: nPr = n! / (n - r)!. A combination counts selections where order doesn’t matter: nCr = n! / (r! (n - r)!). When letters repeat, divide by the factorial of each repeat count (LEVEL has 5! / (2! 2!) = 30 arrangements). Pascal’s triangle builds combinations using only addition: nCr = (n-1)C(r-1) + (n-1)Cr.',
      codeBlocks: [
        {
          code: `from math import comb, perm
from itertools import combinations

print(perm(5, 2))  # 20
print(comb(5, 2))  # 10
print(list(combinations(['A', 'B', 'C'], 2)))
# [('A', 'B'), ('A', 'C'), ('B', 'C')]

def pascal(rows):
    tri = [[1]]
    for _ in range(rows - 1):
        prev = tri[-1]
        tri.append([1] + [prev[i] + prev[i + 1] for i in range(len(prev) - 1)] + [1])
    return tri

for row in pascal(5):
    print(row)
# [1]
# [1, 1]
# [1, 2, 1]
# [1, 3, 3, 1]
# [1, 4, 6, 4, 1]`,
        },
      ],
      commonMistakes: [
        'Using a permutation formula for a team selection',
        'Forgetting that 0! = 1',
        'Counting identical letters as different',
      ],
    },
    {
      title: 'Lesson 6: Probability',
      summary:
        'Probability measures how likely an event is, from 0 (impossible) to 1 (certain). When all outcomes are equally likely, it is favourable outcomes divided by total outcomes. For "at least one", use the complement (1 - none). Expected value is the long-run average: each value multiplied by its probability, summed up (for one fair die, 3.5).',
      details: [
        'Complement: P(not A) = 1 - P(A)',
        'Or: P(A or B) = P(A) + P(B) - P(A and B)',
        'And, for independent events: P(A and B) = P(A) × P(B)',
        'Conditional: P(A given B) = P(A and B) / P(B)',
      ],
      codeBlocks: [
        {
          code: `from fractions import Fraction
from itertools import product

outcomes = list(product(range(1, 7), repeat=2))
sevens = [o for o in outcomes if sum(o) == 7]
print(Fraction(len(sevens), len(outcomes)))  # 1/6`,
        },
      ],
      commonMistakes: [
        'Multiplying probabilities of events that are not independent, such as drawing two cards without replacement',
        'Believing that five heads in a row makes tails more likely next',
        'Forgetting to subtract the overlap in the or rule',
      ],
    },
    {
      title: 'Lesson 7: Statistics basics',
      summary:
        'Statistics summarises data with a few numbers, used in both placement aptitude tests and data roles. The mode is the most frequent value. The mean is pulled by extreme values and the median is not — which is why a college’s median package says more than its average package. A weighted average gives some values more importance, as in CGPA.',
      tables: [
        {
          headers: ['Measure', 'Meaning', 'For 4, 8, 6, 5, 7'],
          rows: [
            ['Mean', 'Sum divided by count', '6'],
            ['Median', 'Middle value after sorting', '6'],
            ['Range', 'Largest minus smallest', '4'],
            ['Variance (population)', 'Average squared distance from the mean', '2'],
            ['Standard deviation (population)', 'Square root of the variance', 'About 1.41'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `import statistics as st

packages = [4.5, 5, 5, 6, 42]   # LPA
print(st.mean(packages))        # 12.5
print(st.median(packages))      # 5
print(st.mode(packages))        # 5

data = [4, 8, 6, 5, 7]
print(st.pvariance(data))            # 2
print(round(st.pstdev(data), 2))     # 1.41

grades = [9, 7, 8]
credits = [4, 3, 3]
cgpa = sum(g * c for g, c in zip(grades, credits)) / sum(credits)
print(cgpa)  # 8.1`,
        },
      ],
      commonMistakes: [
        'Finding the median without sorting first',
        'Averaging two averages that come from groups of different sizes',
        'Mixing up population variance (divide by n) and sample variance (divide by n - 1)',
      ],
    },
    {
      title: 'Lesson 8: Sequences and series',
      summary:
        'An arithmetic progression (AP) adds the same difference each time (3, 7, 11, 15). A geometric progression (GP) multiplies by the same ratio each time (2, 6, 18, 54). A formula often replaces a loop: summing all multiples of 3 below one billion is an AP. Compound interest is a GP in real life: amount = P × (1 + r/100)^t.',
      details: [
        '1 + 2 + ... + n = n(n + 1)/2',
        '1² + 2² + ... + n² = n(n + 1)(2n + 1)/6',
        '1³ + 2³ + ... + n³ = (n(n + 1)/2)²',
      ],
      tables: [
        {
          headers: ['Formula', 'AP (first a, difference d)', 'GP (first a, ratio r ≠ 1)'],
          rows: [
            ['nth term', 'a + (n - 1)d', 'a × r^(n - 1)'],
            ['Sum of n terms', 'n/2 × (2a + (n - 1)d)', 'a × (r^n - 1) / (r - 1)'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `def sum_multiples(k, limit):
    n = (limit - 1) // k  # how many multiples exist
    return k * n * (n + 1) // 2

print(sum_multiples(3, 10))     # 18 (3 + 6 + 9)
print(sum_multiples(3, 10**9))  # 166666666833333333`,
        },
      ],
      commonMistakes: [
        'Using n instead of n - 1 in the nth-term formula',
        'Using the GP sum formula when r = 1. In that case the sum is simply a × n',
      ],
    },
    {
      title: 'Lesson 9: Number systems and bits',
      summary:
        'Decimal uses 10 digits, binary uses 2, octal uses 8 and hexadecimal uses 16 (0-9 then A-F). Computers store numbers in binary, so bitwise operators are very fast. Floating-point numbers are binary approximations (0.1 + 0.2 is 0.30000000000000004), so compare decimals with a tolerance and store money as whole paise.',
      tables: [
        {
          headers: ['Operator', 'Meaning', 'Example'],
          rows: [
            ['&', 'AND: 1 if both bits are 1', '6 & 3 = 2'],
            ['|', 'OR: 1 if either bit is 1', '6 | 3 = 7'],
            ['^', 'XOR: 1 if the bits differ', '6 ^ 3 = 5'],
            ['<<', 'Shift left: multiply by 2 per step', '5 << 2 = 20'],
            ['>>', 'Shift right: halve per step', '20 >> 2 = 5'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `print(bin(13))           # 0b1101
print(oct(13))           # 0o15
print(hex(255))          # 0xff
print(int('1101', 2))    # 13
print(int('FF', 16))     # 255

def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0

print(is_power_of_two(64))  # True
print(is_power_of_two(40))  # False`,
        },
      ],
      commonMistakes: [
        'Comparing floats with ==',
        'Thinking ^ means power. In Python power is **',
        'Ignoring operator precedence in C and Java, where == binds tighter than &',
      ],
    },
    {
      title: 'Lesson 10: Coordinate geometry',
      summary:
        'Points are pairs (x, y). Distance comes from the Pythagorean theorem: √((x2 - x1)² + (y2 - y1)²). Midpoint is ((x1 + x2)/2, (y1 + y2)/2) and slope is (y2 - y1)/(x2 - x1). To check whether three points are collinear, cross-multiply to avoid dividing by zero on vertical lines. In games and maps, comparing squared distances avoids the square root.',
      codeBlocks: [
        {
          code: `import math

a, b = (1, 2), (4, 6)
print(math.dist(a, b))                       # 5.0
print(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))  # (2.5, 4.0)

def collinear(p, q, r):
    return (q[1] - p[1]) * (r[0] - p[0]) == (r[1] - p[1]) * (q[0] - p[0])

print(collinear((0, 0), (2, 2), (5, 5)))  # True
print(collinear((0, 0), (0, 3), (1, 7)))  # False

def in_range(player, item, radius):
    dx, dy = player[0] - item[0], player[1] - item[1]
    return dx * dx + dy * dy <= radius * radius

print(in_range((0, 0), (3, 4), 5))  # True`,
        },
      ],
      commonMistakes: [
        'Dividing by zero on vertical lines',
        'Giving the shoelace formula polygon corners in random order. They must go around the boundary',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'How do you check if a number is a perfect square?',
      a: 'Compute the integer square root r and test whether r × r equals the number. In Python, use math.isqrt.',
    },
    {
      q: 'How many trailing zeros does 100! have?',
      a: '24, from 100/5 = 20 plus 100/25 = 4.',
    },
    {
      q: 'What are co-prime numbers?',
      a: 'Two numbers whose GCD is 1, such as 8 and 15.',
    },
    {
      q: 'How many handshakes happen among 10 people if each pair shakes once?',
      a: '10C2 = 45.',
    },
    {
      q: 'What is the probability that two people share a birthday in a room of 23?',
      a: 'Just over 50%, assuming 365 equally likely birthdays. This is the birthday paradox.',
    },
    {
      q: 'How do you swap two numbers without a third variable?',
      a: 'Using arithmetic or XOR, though XOR fails if both names refer to the same memory location. In Python, a, b = b, a is enough.',
    },
    {
      q: 'How do you find a missing number from 1 to n?',
      a: 'Subtract the sum of the given numbers from n(n + 1)/2.',
    },
    {
      q: 'What is the angle between clock hands at 3:30?',
      a: '75 degrees. The minute hand is at 180 and the hour hand is at 105.',
    },
    {
      q: 'A can finish a job in 10 days and B in 15. How long together?',
      a: 'Their rates add: 1/10 + 1/15 = 1/6, so 6 days.',
    },
    {
      q: 'How do you compute a very large Fibonacci number quickly?',
      a: 'Use matrix exponentiation or the fast doubling method, both of which need O(log n) multiplications.',
    },
  ],
  howChallengesAreSolved: [
    'Prime Locker: reject n < 2, then try divisors from 2 to √n.',
    'Synchronized Lights: the answer is the LCM. For 4 and 6 seconds, that is 12.',
    'Digital Root: keep summing digits until one is left. 987 gives 24, then 6.',
    'Trailing Zeros: each zero needs a 2 × 5, and 5s are scarcer. Count n/5 + n/25 + n/125 and so on.',
    "Fast Power Mod: square the base and multiply it in only when the exponent's bit is 1.",
    'Divisor Count: divisors come in pairs (d, n/d), so loop to √n and count a perfect square root once.',
    'Team Selection: compute nCr by multiplying and dividing step by step, without full factorials.',
    'Median Salary: sort. Take the middle value, or the average of the two middle values.',
    'Base Converter: divide by b repeatedly and prepend each remainder. 10 in base 2 is 1010.',
    'Plot Area: the shoelace formula sums x1·y2 - x2·y1 over every edge, then halves the absolute value.',
  ],
  interviewQuestions: [
    {
      q: 'Why check primes only up to √n?',
      a: 'If n = a × b, at least one of a and b is at most √n.',
    },
    {
      q: 'Why use mod 1,000,000,007?',
      a: 'It is a large prime, which keeps values bounded and allows modular inverses.',
    },
    {
      q: 'Permutation or combination?',
      a: 'Order matters in a permutation and does not in a combination.',
    },
  ],
};
