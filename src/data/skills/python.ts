import { SkillLearningContent } from './types';

export const pythonData: SkillLearningContent = {
  skill: 'Python',
  whatItIs:
    'Python is a high-level, dynamically typed language created by Guido van Rossum and first released in 1991. It is used for web backends, automation, data science and AI.',
  howItWorks: {
    summary:
      'CPython compiles your code to bytecode and runs it on a virtual machine. Indentation defines code blocks. Core topics:',
    keyPoints: [
      'Data types: list (mutable, ordered), tuple (immutable), set (unique items), dict (key to value)',
      'Functions: default arguments, *args, **kwargs, lambdas',
      'Comprehensions: build a collection in one expression',
      'OOP: classes, __init__, inheritance',
      'Exceptions and files: try/except, with open(...)',
      'Generators and decorators: lazy sequences, and functions that wrap other functions',
    ],
    exampleLabel: 'Example, comprehension and lambda key',
    exampleCode: `students = [("Asha", 88), ("Ben", 42), ("Chitra", 95)]

passed = [name for name, marks in students if marks >= 50]
print(passed)  # ['Asha', 'Chitra']

topper = max(students, key=lambda s: s[1])
print(topper)  # ('Chitra', 95)`,
  },
  lessons: [
    {
      title: 'Lesson 1: Variables, types and input/output',
      summary:
        'In Python a variable is a name tag attached to an object. You don’t declare its type; the object knows its own type, and the same name can later point to something else. Python integers have no fixed size, so 2 ** 100 simply works. input() always returns a string, so convert it when you need a number.',
      codeBlocks: [
        {
          code: `name = "Asha"
age = 21
cgpa = 8.75
placed = False

print(type(name), type(age), type(cgpa), type(placed))
# <class 'str'> <class 'int'> <class 'float'> <class 'bool'>

print(f"{name} is {age} with a CGPA of {cgpa:.1f}")
# Asha is 21 with a CGPA of 8.8

n = int(input())                          # one integer
a, b = map(int, input().split())          # two integers on one line
nums = list(map(int, input().split()))    # a whole line of integers

print(7 / 2)    # 3.5  true division, always a float
print(7 // 2)   # 3    floor division
print(-7 // 2)  # -4   floors towards negative infinity
print(7 % 2)    # 1    remainder
print(2 ** 10)  # 1024 power`,
        },
      ],
      commonMistakes: [
        'Adding input() values without converting them: "2" + "3" is "23"',
        'Expecting 7 / 2 to be 3',
        'Naming a variable list, str or sum, which hides the built-in',
      ],
    },
    {
      title: 'Lesson 2: Conditions and loops',
      summary:
        'Python uses indentation (conventionally four spaces) to mark blocks. Falsy values: False, None, 0, 0.0, "", [], {}, () and set(). A for loop walks over a sequence; a while loop runs until its condition fails. A loop’s else runs only if the loop finished without a break.',
      codeBlocks: [
        {
          code: `marks = 67
if marks >= 75:
    print("Distinction")
elif marks >= 40:
    print("Pass")
else:
    print("Fail")
# Pass

for i in range(1, 6, 2):
    print(i, end=" ")                    # 1 3 5

for index, city in enumerate(["Pune", "Delhi"], start=1):
    print(index, city)                   # 1 Pune / 2 Delhi

for name, score in zip(["A", "B"], [90, 80]):
    print(name, score)                   # A 90 / B 80

n = 29
for d in range(2, int(n ** 0.5) + 1):
    if n % d == 0:
        print("Not prime")
        break
else:
    print("Prime")                       # Prime`,
        },
      ],
      commonMistakes: [
        'Forgetting that range(1, 5) stops at 4',
        'Writing = where == is meant',
        'Forgetting to change the loop variable in a while, which loops forever',
      ],
    },
    {
      title: 'Lesson 3: Strings',
      summary:
        'A string is an immutable sequence of characters. Slicing has the form s[start:stop:step] with stop excluded and negative indexes counting from the end.',
      codeBlocks: [
        {
          code: `s = "placement"
print(s[0])       # p
print(s[-1])      # t
print(s[:5])      # place
print(s[5:])      # ment
print(s[::-1])    # tnemecalp

line = "  Learn Python Daily  "
print(line.strip())                  # Learn Python Daily
print(line.split())                  # ['Learn', 'Python', 'Daily']
print("-".join(["2026", "12"]))      # 2026-12
print("banana".count("a"))           # 3
print("banana".find("na"))           # 2
print("banana".replace("a", "o"))    # bonono
print("abc123".isalnum())            # True
print(ord("a"), chr(98))             # 97 b

def is_palindrome(text):
    clean = [c.lower() for c in text if c.isalnum()]
    return clean == clean[::-1]

print(is_palindrome("Was it a car or a cat I saw?"))  # True
print(is_palindrome("python"))                        # False`,
        },
      ],
      commonMistakes: [
        'Trying s[0] = "P", which raises TypeError',
        'Calling s.strip() and not storing the result',
        'Building a long string with += in a loop. Collect the parts in a list and use join',
      ],
    },
    {
      title: 'Lesson 4: Lists, tuples, sets and dictionaries',
      summary:
        'These four containers cover most placement problems: a list is a to-do list you can edit, a tuple is a printed receipt, a set is a guest list with no duplicates, and a dictionary is a phone book.',
      tables: [
        {
          headers: ['Container', 'Ordered', 'Mutable', 'Duplicates', 'Membership test'],
          rows: [
            ['list', 'Yes', 'Yes', 'Allowed', 'O(n)'],
            ['tuple', 'Yes', 'No', 'Allowed', 'O(n)'],
            ['set', 'No', 'Yes', 'Not allowed', 'O(1) average'],
            ['dict', 'Insertion order', 'Yes', 'Keys unique', 'O(1) average for keys'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `scores = [72, 95, 61]
scores.append(88)
scores.sort()
print(scores)          # [61, 72, 88, 95]
print(scores.pop())    # 95

point = (3, 4)
x, y = point
print(x + y)           # 7

a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b, a - b)  # {2, 3} {1, 2, 3, 4} {1}

stock = {"pen": 10}
stock["book"] = 5
print(stock.get("bag", 0))  # 0

def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
    return None

print(two_sum([2, 7, 11, 15], 9))  # (0, 1)`,
        },
      ],
      commonMistakes: [
        'Writing grid = [[0] * 3] * 3, which makes three references to one row. Use [[0] * 3 for _ in range(3)]',
        'Writing b = a and expecting a copy. Use a.copy()',
        'Writing {} for an empty set. That is an empty dict; use set()',
      ],
    },
    {
      title: 'Lesson 5: Functions, scope and recursion',
      summary:
        'A function takes inputs, does a job and returns a result (None if no return). *args collects extra positional arguments into a tuple and **kwargs collects keyword arguments into a dict. Python looks up names in LEGB order: Local, Enclosing, Global, Built-in. Use @lru_cache for memoised recursion.',
      codeBlocks: [
        {
          code: `def bill(price, qty=1, *extras, **options):
    total = price * qty + sum(extras)
    if options.get("gst"):
        total *= 1.18
    return round(total, 2)

print(bill(100))                    # 100
print(bill(100, 2, 30, 20))         # 250
print(bill(100, 2, gst=True))       # 236.0

from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))  # 12586269025`,
        },
      ],
      commonMistakes: [
        'A mutable default such as def add(x, items=[]). The same list is shared by every call. Use items=None and create the list inside',
        'Printing a result when the caller needs it returned',
        'Deep recursion, which hits the default limit of about 1,000 frames and raises RecursionError',
      ],
    },
    {
      title: 'Lesson 6: Comprehensions, lambdas and sorting',
      summary:
        'A comprehension builds a collection in one readable line. sorted() returns a new list while list.sort() sorts in place and returns None; both are stable. collections.Counter, defaultdict and deque save a lot of code in tests.',
      codeBlocks: [
        {
          code: `squares = [n * n for n in range(1, 6)]
evens = [n for n in range(10) if n % 2 == 0]
lengths = {w: len(w) for w in ["sql", "react"]}
initials = {name[0] for name in ["Asha", "Amit", "Ben"]}

students = [("Ben", 82), ("Asha", 95), ("Chitra", 82)]
ranked = sorted(students, key=lambda s: (-s[1], s[0]))
print(ranked)  # [('Asha', 95), ('Ben', 82), ('Chitra', 82)]

from collections import Counter, defaultdict, deque
print(Counter("mississippi").most_common(2))  # [('i', 4), ('s', 4)]

groups = defaultdict(list)
for word in ["ant", "bee", "ape"]:
    groups[word[0]].append(word)
print(dict(groups))  # {'a': ['ant', 'ape'], 'b': ['bee']}`,
        },
      ],
      commonMistakes: [
        'Writing x = items.sort() and getting None',
        'Nesting three comprehensions into one unreadable line',
        'Using list.pop(0) as a queue, which is O(n). deque.popleft() is O(1)',
      ],
    },
    {
      title: 'Lesson 7: Object-oriented programming',
      summary:
        'A class bundles data with functions. __init__ sets up each new object and self is the object itself. All four OOP pillars appear in Python: encapsulation (_balance convention), inheritance (super()), polymorphism (duck typing / method overriding), abstraction (abc module). @classmethod receives the class; @staticmethod receives neither class nor object; @property lets a method be read like an attribute.',
      codeBlocks: [
        {
          code: `class Student:
    college = "ABC Institute"          # class attribute, shared

    def __init__(self, name, marks):
        self.name = name               # instance attributes
        self.marks = marks

    def average(self):
        return sum(self.marks) / len(self.marks)

    def __str__(self):
        return f"{self.name}: {self.average():.1f}"

class Topper(Student):
    def __init__(self, name, marks, award):
        super().__init__(name, marks)
        self.award = award

    def __str__(self):
        return f"{super().__str__()} ({self.award})"

for s in [Student("Ben", [60, 70]), Topper("Asha", [95, 97], "Gold")]:
    print(s)`,
          output: `Ben: 65.0
Asha: 96.0 (Gold)`,
        },
      ],
      commonMistakes: [
        "Leaving self out of a method's parameters",
        'Putting a list as a class attribute when each object needs its own',
        'Forgetting super().__init__() in a subclass that defines __init__',
      ],
    },
    {
      title: 'Lesson 8: Exceptions and files',
      summary:
        'Catch exceptions with try/except; else runs when no exception occurred and finally runs in every case. Use raise ValueError(...) to signal an error. Files are best opened with "with", which closes them even if an error occurs ("r" reads, "w" overwrites, "a" appends, "x" creates if absent).',
      codeBlocks: [
        {
          code: `def safe_divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
        return None
    else:
        return result
    finally:
        print("Attempt finished")

print(safe_divide(10, 2))
print(safe_divide(10, 0))`,
          output: `Attempt finished
5.0
Cannot divide by zero
Attempt finished
None`,
        },
        {
          label: 'Files and JSON with context manager',
          code: `import json

with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("line one\\nline two\\n")

with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())

with open("user.json", "w") as f:
    json.dump({"name": "Asha", "solved": 12}, f)

with open("user.json") as f:
    print(json.load(f)["solved"])  # 12`,
        },
      ],
      commonMistakes: [
        'A bare except:, which also catches KeyboardInterrupt and hides real bugs',
        'Opening a file in "w" mode when you meant to append. It erases the contents',
        "Wrapping fifty lines in one try, so you can't tell which line failed",
      ],
    },
    {
      title: 'Lesson 9: Iterators, generators and decorators',
      summary:
        'A generator produces values one at a time on demand using yield (like a tap vs a filled tank). A decorator wraps another function to add behaviour before or after it without editing the original (@logged is shorthand for add = logged(add)).',
      codeBlocks: [
        {
          code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))                          # [3, 2, 1]
print(sum(x * x for x in range(1_000)))            # 332833500

from functools import wraps

def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        print(f"{func.__name__}{args} -> {result}")
        return result
    return wrapper

@logged
def add(a, b):
    return a + b

add(3, 4)  # add(3, 4) -> 7`,
        },
      ],
      commonMistakes: [
        'Looping over the same generator twice. It is empty the second time',
        'Forgetting to return the result from wrapper, so the decorated function returns None',
        "Leaving out @wraps, which loses the original function's name and docstring",
      ],
    },
  ],
  moreInterviewQuestions: [
    { q: 'What is PEP 8?', a: 'The official style guide for Python code.' },
    {
      q: 'Shallow copy vs deep copy?',
      a: 'A shallow copy creates a new outer object that shares the inner objects. copy.deepcopy copies the inner objects too.',
    },
    {
      q: 'Which built-in types are mutable?',
      a: 'list, dict, set and bytearray. int, float, str, tuple and frozenset are immutable.',
    },
    {
      q: 'What do *args and **kwargs do?',
      a: 'They collect extra positional arguments into a tuple and extra keyword arguments into a dict.',
    },
    {
      q: 'How is memory managed?',
      a: 'CPython uses reference counting plus a garbage collector that finds reference cycles.',
    },
    {
      q: 'What does if __name__ == "__main__": do?',
      a: 'It runs the block only when the file is executed directly and skips it when the file is imported.',
    },
    {
      q: 'What is the difference between a module and a package?',
      a: 'A module is usually a single .py file. A package is a collection of modules under one namespace, usually a folder.',
    },
    {
      q: 'What is a virtual environment?',
      a: 'An isolated set of installed packages for one project, created with python -m venv.',
    },
    {
      q: 'append vs extend?',
      a: 'append adds its argument as one element. extend adds each element of an iterable.',
    },
    {
      q: 'What is duck typing?',
      a: 'Code cares whether an object supports the needed operations and not about its declared type.',
    },
  ],
  howChallengesAreSolved: [
    'Vowel Counter: lowercase the text and count characters found in aeiou.',
    'Anagram Check: two words are anagrams if their sorted letters are identical.',
    'Initials Maker: split the name, take each first letter in uppercase, join with dots.',
    'Remove Duplicates: dict.fromkeys(a) keeps unique keys in first-seen order.',
    'Run Length Encoder: itertools.groupby groups consecutive equal characters. Output each with its group size.',
    'Second Largest: take the unique values, sort them, read index -2, and handle the case with fewer than two.',
    'Password Strength: check the length, then use any() for uppercase, lowercase and digit.',
    'Matrix Transpose: zip(*rows) turns rows into columns.',
    'Grade Grouper: dict.setdefault(grade, []) creates each list on first use, then appends the name.',
    'Flatten Nested List: recursion. If an item is a list, flatten it, otherwise keep it.',
  ],
  interviewQuestions: [
    {
      q: 'List vs tuple?',
      a: 'Lists can change after creation and tuples cannot.',
    },
    {
      q: 'is vs ==?',
      a: 'is checks whether two names point to the same object. == checks whether the values are equal.',
    },
    {
      q: 'What is the GIL?',
      a: 'A lock in standard CPython that lets one thread run Python bytecode at a time. Newer versions offer a free-threaded build without it.',
    },
  ],
};
