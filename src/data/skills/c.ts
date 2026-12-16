import { SkillLearningContent } from './types';

export const cData: SkillLearningContent = {
  skill: 'C',
  whatItIs:
    'C is a compiled, procedural language created by Dennis Ritchie at Bell Labs in the early 1970s. It is used for operating systems and embedded devices, and it teaches how memory actually works.',
  howItWorks: {
    summary:
      'Source code goes through preprocessing, compilation, assembly and linking to become an executable. The concepts to master are:',
    keyPoints: [
      'Data types: int, float, double, char, each with a fixed size on a given system',
      'Control flow: if, switch, for, while',
      "Arrays and strings: a string is a char array ending in '\\0'",
      'Pointers: variables that hold memory addresses',
      'Memory management: malloc requests heap memory and free releases it',
      'Structs: group related fields into one type',
    ],
    exampleLabel: 'Example, pointers',
    exampleCode: `#include <stdio.h>

void swap(int *a, int *b) {
    int t = *a;   // * reads the value at an address
    *a = *b;
    *b = t;
}

int main(void) {
    int x = 3, y = 7;
    swap(&x, &y);           // & gives the address
    printf("%d %d\\n", x, y); // 7 3
    return 0;
}`,
  },
  lessons: [
    {
      title: 'Lesson 1: Your first program and how it is compiled',
      summary:
        'A C program is text that a compiler translates into machine instructions. Think of writing a letter in English for someone who reads only Japanese: the compiler is the translator, and it translates the whole letter before the reader sees any of it.',
      details: [
        '1. Preprocessing handles lines starting with #, such as includes and macros.',
        '2. Compilation turns the C code into assembly.',
        '3. Assembly turns that into an object file of machine code.',
        '4. Linking joins your object files and libraries into one executable.',
        'Compile with: gcc -Wall -Wextra hello.c -o hello && ./hello',
      ],
      codeBlocks: [
        {
          code: `#include <stdio.h>

int main(void) {
    printf("Hello, Placement Bridge!\\n");
    return 0;
}`,
          output: 'Hello, Placement Bridge!',
        },
      ],
      commonMistakes: [
        'Writing void main(). Use int main(void)',
        'Ignoring warnings. Compile with -Wall -Wextra and read them, because many warnings are real bugs',
        'Forgetting that C is case sensitive: Printf is not printf',
      ],
    },
    {
      title: 'Lesson 2: Variables, data types, input and output',
      summary:
        'A variable is a named box in memory, and its type decides how big the box is and how its bits are read. Beware of integer division (437 / 500 = 0) and remember that char is a small number ("A" is 65 in ASCII). Reading input with scanf needs the address (&) of the variable, and checking its return value tells you whether a number was actually read.',
      tables: [
        {
          headers: ['Type', 'Holds', 'Typical size', 'printf', 'scanf'],
          rows: [
            ['char', 'One character', '1 byte', '%c', '%c'],
            ['int', 'Whole numbers', '4 bytes', '%d', '%d'],
            ['long long', 'Large whole numbers', '8 bytes', '%lld', '%lld'],
            ['float', 'Decimals, about 7 digits', '4 bytes', '%f', '%f'],
            ['double', 'Decimals, about 15 digits', '8 bytes', '%f', '%lf'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `#include <stdio.h>

int main(void) {
    int marks = 437, total = 500;
    double wrong = marks / total * 100;
    double right = (double) marks / total * 100;

    printf("%.1f\\n", wrong);
    printf("%.1f\\n", right);
    printf("%d\\n", 'A' + 1);
    printf("%c\\n", 'A' + 1);
    return 0;
}`,
          output: `0.0
87.4
66
B`,
        },
        {
          label: 'Safe scanf input',
          code: `int age;
if (scanf("%d", &age) == 1) {
    printf("Next year you will be %d\\n", age + 1);
}`,
        },
      ],
      commonMistakes: [
        'Forgetting & in scanf',
        'Using a local variable before giving it a value. It contains garbage',
        'Overflowing an int, whose maximum is usually 2,147,483,647. Signed overflow is undefined behaviour',
      ],
    },
    {
      title: 'Lesson 3: Operators, conditions and loops',
      summary:
        'Operators combine values: arithmetic (+ - * / %), comparison (== != < > <= >=), logical (&& || !) and bitwise (& | ^ ~ << >>). && and || short-circuit. Use for when you know how many times to repeat, while until a condition changes, and do while when the body must run at least once. break leaves early and continue skips to the next iteration.',
      codeBlocks: [
        {
          label: 'Conditions and switch',
          code: `#include <stdio.h>

int main(void) {
    int score = 72;
    if (score >= 75) printf("Distinction\\n");
    else if (score >= 40) printf("Pass\\n");
    else printf("Fail\\n");

    int day = 2;
    switch (day) {
        case 1: printf("Monday\\n"); break;
        case 2: printf("Tuesday\\n"); break;
        default: printf("Another day\\n");
    }
    return 0;
}`,
          output: `Pass
Tuesday`,
        },
        {
          label: 'Loops and pattern printing',
          code: `#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) printf("%d ", i);
    printf("\\n");

    int n = 4096, halves = 0;
    while (n > 1) { n /= 2; halves++; }
    printf("%d\\n", halves);

    for (int row = 1; row <= 4; row++) {
        for (int col = 1; col <= row; col++) printf("*");
        printf("\\n");
    }
    return 0;
}`,
          output: `1 2 3 4 5
12
*
**
***
****`,
        },
      ],
      commonMistakes: [
        'Writing if (x = 5), which assigns 5 and is always true',
        'Leaving out break in a switch, so execution falls into the next case',
        'Putting a semicolon right after for (...), which gives the loop an empty body',
      ],
    },
    {
      title: 'Lesson 4: Functions and recursion',
      summary:
        'A function is a named block of code that does one job (like a mixer grinder: ingredients in, result out). C passes arguments by value — to change the caller’s variable, pass its address and write through the pointer. Recursion needs a base case and a recursive case; Tower of Hanoi with n discs takes 2^n - 1 moves.',
      codeBlocks: [
        {
          label: 'Pass by value vs pointer',
          code: `#include <stdio.h>

void try_change(int x) { x = 100; }
void really_change(int *x) { *x = 100; }

int main(void) {
    int a = 5;
    try_change(a);
    printf("%d\\n", a);
    really_change(&a);
    printf("%d\\n", a);
    return 0;
}`,
          output: `5
100`,
        },
        {
          label: 'Recursion: factorial and Tower of Hanoi',
          code: `#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    printf("%c -> %c\\n", from, to);
    hanoi(n - 1, via, to, from);
}

int main(void) {
    printf("%lld\\n", factorial(10));
    hanoi(2, 'A', 'C', 'B');
    return 0;
}`,
          output: `3628800
A -> B
A -> C
B -> C`,
        },
      ],
      commonMistakes: [
        'No base case, or one that is never reached. The stack fills up and the program crashes',
        'Calling a function before it is declared. Put a prototype such as int add(int, int); above the call',
        'Returning the address of a local variable. The variable is destroyed when the function returns',
      ],
    },
    {
      title: 'Lesson 5: Arrays and strings',
      summary:
        'An array is a row of same-type values stored side by side (indexed 0 to n-1; C does not check bounds). A string is a char array ending with the null character "\\0", so "code" needs 5 bytes.',
      tables: [
        {
          headers: ['Function (<string.h>)', 'Does'],
          rows: [
            ['strlen(s)', "Length, not counting '\\0'"],
            ['strcmp(a, b)', '0 if equal, negative or positive otherwise'],
            ['strcpy(dst, src)', 'Copies, and dst must be large enough'],
            ['strcat(dst, src)', 'Appends, and dst must be large enough'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Bubble sort & 2D array',
          code: `#include <stdio.h>

int main(void) {
    int a[] = {34, 12, 89, 5, 61};
    int n = sizeof a / sizeof a[0];

    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            }

    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\\n");

    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
    printf("%d\\n", grid[1][2]);
    return 0;
}`,
          output: `5 12 34 61 89
6`,
        },
        {
          label: 'In-place string reversal',
          code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "placement";
    int n = strlen(s);
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
    }
    printf("%d %s\\n", n, s);
    printf("%zu\\n", sizeof s);
    return 0;
}`,
          output: `9 tnemecalp
10`,
        },
      ],
      commonMistakes: [
        'Looping with i <= n instead of i < n, which reads past the end',
        'Comparing strings with ==, which compares addresses. Use strcmp',
        "Leaving no room for '\\0'",
      ],
    },
    {
      title: 'Lesson 6: Pointers in depth',
      summary:
        'A pointer is a variable whose value is a memory address: &x gives the address of x, and *p gives the value at p. Arrays convert to a pointer to their first element in most expressions, and a[i] means *(a + i).',
      details: [
        'Null pointer: points to nothing, written NULL.',
        'Wild pointer: declared but never initialised.',
        'Dangling pointer: still holds the address of memory that no longer exists.',
        'Void pointer: void *, a generic address with no element type.',
        'Function pointer: holds the address of a function, used for callbacks such as qsort.',
      ],
      codeBlocks: [
        {
          label: 'Pointer and pointer-to-pointer',
          code: `#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;
    int **pp = &p;

    printf("%d %d %d\\n", x, *p, **pp);
    *p = 50;
    printf("%d\\n", x);
    **pp = 60;
    printf("%d\\n", x);
    return 0;
}`,
          output: `42 42 42
50
60`,
        },
        {
          label: 'Pointer arithmetic over an array',
          code: `#include <stdio.h>

int sum(const int *arr, int n) {
    int total = 0;
    for (const int *q = arr; q < arr + n; q++) total += *q;
    return total;
}

int main(void) {
    int a[] = {10, 20, 30, 40};
    printf("%d %d %d\\n", a[2], *(a + 2), sum(a, 4));
    return 0;
}`,
          output: '30 30 100',
        },
      ],
      commonMistakes: [
        'Dereferencing a null or uninitialised pointer',
        'Reading int *p, q; as two pointers. Only p is a pointer',
        'Using sizeof on an array parameter to get its length. It gives the size of a pointer',
      ],
    },
    {
      title: 'Lesson 7: Dynamic memory management',
      summary:
        'Local variables live on the stack and disappear when their function returns. When you need memory whose size is known only at runtime, or that must outlive the function, allocate it on the heap and free it when done. Compile with -fsanitize=address in GCC/Clang (or Valgrind on Linux) to catch memory bugs.',
      details: [
        'Four classic memory bugs: (1) Memory leak (never call free), (2) Use after free, (3) Double free, (4) Buffer overflow.',
      ],
      tables: [
        {
          headers: ['Function (<stdlib.h>)', 'Purpose'],
          rows: [
            ['malloc(bytes)', 'Allocate uninitialised memory'],
            ['calloc(count, size)', 'Allocate memory set to zero'],
            ['realloc(p, bytes)', 'Resize a block, possibly moving it'],
            ['free(p)', 'Release the block'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 3;
    int *a = malloc(n * sizeof *a);
    if (a == NULL) return 1;

    for (int i = 0; i < n; i++) a[i] = (i + 1) * 10;

    int *bigger = realloc(a, 5 * sizeof *a);
    if (bigger == NULL) { free(a); return 1; }
    a = bigger;
    a[3] = 40; a[4] = 50;

    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\\n");

    free(a);
    a = NULL;
    return 0;
}`,
          output: '10 20 30 40 50',
        },
      ],
      commonMistakes: [
        'Not checking the result of malloc',
        'Allocating strlen(s) bytes for a copy of s. You need strlen(s) + 1',
        'Calling free on a local array. Only free what the allocation functions returned',
      ],
    },
    {
      title: 'Lesson 8: Structures, unions and enums',
      summary:
        'A struct groups related values of different types under one name. Use . with a struct variable and -> with a pointer to a struct. A union shares the same memory across all members (size is at least its largest member). An enum gives names to integer constants (0, 1, 2...). A struct may be larger than the sum of its members due to compiler alignment padding.',
      codeBlocks: [
        {
          label: 'Typedef struct and pointer access',
          code: `#include <stdio.h>

typedef struct {
    int roll;
    char name[20];
    double cgpa;
} Student;

void add_bonus(Student *s) { s->cgpa += 0.5; }

int main(void) {
    Student batch[] = {{1, "Asha", 8.1}, {2, "Ben", 7.4}};
    add_bonus(&batch[1]);
    for (int i = 0; i < 2; i++)
        printf("%d %s %.1f\\n", batch[i].roll, batch[i].name, batch[i].cgpa);
    return 0;
}`,
          output: `1 Asha 8.1
2 Ben 7.9`,
        },
        {
          label: 'Linked list node with self-referential struct',
          code: `#include <stdio.h>

struct Node { int value; struct Node *next; };

int main(void) {
    struct Node c = {30, NULL}, b = {20, &c}, a = {10, &b};
    for (struct Node *p = &a; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\\n");
    return 0;
}`,
          output: '10 20 30',
        },
      ],
      commonMistakes: [
        'Forgetting the semicolon after the closing brace of a struct definition',
        'Comparing two structs with ==, which C does not allow. Compare the fields',
        'Passing large structs by value in a loop when a const pointer would avoid the copying',
      ],
    },
    {
      title: 'Lesson 9: Files, the preprocessor and storage classes',
      summary:
        'File handling follows open, use, close ("w" creates/empties, "r" reads, "a" appends). The preprocessor performs text substitution before compilation — always parenthesise macro parameters and the whole body. Storage classes: auto (local default), static inside function (persists across calls), static at file level (internal linkage), extern (defined elsewhere), register (CPU hint).',
      codeBlocks: [
        {
          label: 'File I/O with fopen, fprintf, fscanf, fclose',
          code: `#include <stdio.h>

int main(void) {
    FILE *f = fopen("marks.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "Asha 88\\nBen 74\\n");
    fclose(f);

    f = fopen("marks.txt", "r");
    if (f == NULL) return 1;
    char name[20];
    int marks;
    while (fscanf(f, "%19s %d", name, &marks) == 2)
        printf("%s scored %d\\n", name, marks);
    fclose(f);
    return 0;
}`,
          output: `Asha scored 88
Ben scored 74`,
        },
        {
          label: 'Macro parentheses',
          code: `#include <stdio.h>
#define BAD(x)  x * x
#define GOOD(x) ((x) * (x))

int main(void) {
    printf("%d %d\\n", BAD(2 + 3), GOOD(2 + 3));
    return 0;
}`,
          output: '11 25',
        },
      ],
      commonMistakes: [
        'Not checking whether fopen returned NULL',
        'Using while (!feof(f)) to read, which processes the last record incorrectly. Loop on the result of the read itself',
        'Passing i++ to a macro that uses its argument twice',
      ],
    },
    {
      title: 'Lesson 10: Placement-round problem solving in C',
      summary:
        'Most C questions in placement tests fall into three groups: predict the output, find the bug, and write a short program. For predict the output, trace a small table of variables and watch integer division, post-increment and scope. For write a program: read constraints, work an example by hand, decide the loop, handle edge cases (0, 1, negative, empty), then code. Memorise: prime check, palindrome, reverse a string, Fibonacci, GCD, binary search, bubble sort, reversing a linked list.',
      codeBlocks: [
        {
          label: 'Static vs local variable',
          code: `#include <stdio.h>

void visit(void) {
    static int count = 0;
    int local = 0;
    count++; local++;
    printf("%d %d\\n", count, local);
}

int main(void) {
    visit(); visit(); visit();
    return 0;
}`,
          output: `1 1
2 1
3 1`,
        },
        {
          label: 'Second largest element in one pass',
          code: `#include <stdio.h>
#include <limits.h>

int main(void) {
    int a[] = {12, 45, 7, 45, 31};
    int n = sizeof a / sizeof a[0];
    int first = INT_MIN, second = INT_MIN, found = 0;

    for (int i = 0; i < n; i++) {
        if (i == 0 || a[i] > first) {
            if (i > 0) { second = first; found = 1; }
            first = a[i];
        } else if (a[i] < first && (!found || a[i] > second)) {
            second = a[i];
            found = 1;
        }
    }
    if (found) printf("%d\\n", second);
    else printf("No second largest\\n");
    return 0;
}`,
          output: '31',
        },
      ],
      commonMistakes: [
        'Starting to type before working an example by hand',
        'Guessing the output of i = i++ + 1. It is undefined behaviour, and saying so is the correct answer',
        'Testing only with the sample input',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'What does sizeof return?',
      a: 'The size of a type or object in bytes, as a value of type size_t.',
    },
    {
      q: 'Call by value vs call by reference in C?',
      a: 'C has only call by value. Reference behaviour is simulated by passing a pointer, which is itself copied.',
    },
    {
      q: 'What is a memory leak?',
      a: 'Heap memory that is no longer needed but was never freed.',
    },
    {
      q: 'Difference between ++i and i++?',
      a: '++i increments and yields the new value. i++ yields the old value and increments.',
    },
    {
      q: 'What is volatile?',
      a: 'A qualifier telling the compiler that a value can change outside normal program flow, such as a hardware register, so accesses must not be optimised away.',
    },
    {
      q: 'Struct vs union?',
      a: 'Struct members each have their own storage. Union members share storage.',
    },
    {
      q: 'What is a header guard?',
      a: "An #ifndef, #define, #endif pattern that stops a header's contents from being included twice in one translation unit.",
    },
    {
      q: 'Why is gets unsafe?',
      a: 'It has no way to limit input length and overflows its buffer. It was removed in C11, and fgets is the replacement.',
    },
    {
      q: 'What is a stack overflow?',
      a: 'Running out of call stack space, commonly through unbounded recursion or very large local arrays.',
    },
    {
      q: 'What is undefined behaviour?',
      a: 'Code for which the C standard imposes no requirements, such as out-of-bounds access. It may appear to work and then fail on another compiler or input.',
    },
  ],
  howChallengesAreSolved: [
    'Sum of Marks: loop over the array and add each value to a total.',
    'Digit Counter: divide by 10 until the number is a single digit, counting the divisions.',
    'Palindrome Plate: compare characters from both ends, moving inward.',
    'Hottest Day: track the index of the largest value, updating only on a strictly larger one.',
    'Set Bits: n &= n - 1 removes the lowest 1 bit, so count how many times it runs.',
    'Bracket Depth: add 1 on (, subtract 1 on ), and remember the highest value.',
    'Unique Ticket: XOR everything. Equal pairs cancel to 0 and the single value remains.',
    'Fibonacci Term: keep only the last two terms and roll them forward.',
    "String to Integer: for each character, value = value * 10 + (c - '0').",
    'Longest Win Streak: increase a counter on a win, reset it on a loss, and keep the maximum.',
  ],
  interviewQuestions: [
    {
      q: 'malloc vs calloc?',
      a: 'malloc leaves memory uninitialised, while calloc sets it to zero.',
    },
    {
      q: 'What is a dangling pointer?',
      a: 'A pointer to memory that has already been freed or gone out of scope.',
    },
    {
      q: 'What causes a segmentation fault?',
      a: "Accessing memory the program isn't allowed to touch, such as through a NULL pointer.",
    },
  ],
};
