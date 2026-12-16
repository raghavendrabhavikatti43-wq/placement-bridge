import { SkillLearningContent } from './types';

export const javaData: SkillLearningContent = {
  skill: 'Java',
  whatItIs:
    'Java is a statically typed, object-oriented language released by Sun Microsystems in 1995. It is widely used for backend systems and Android, and is asked about heavily in service-company placements.',
  howItWorks: {
    summary:
      'javac compiles source code into bytecode, and the JVM runs that bytecode on any operating system. Core topics:',
    keyPoints: [
      'JDK, JRE, JVM: the JDK is for developing, the JRE for running, and the JVM executes the bytecode',
      'OOP: classes, interfaces, abstract classes, inheritance, polymorphism',
      'Collections: ArrayList, HashMap, HashSet, TreeMap',
      'Exceptions: try, catch, finally, throw',
      'Garbage collection: the JVM frees objects that are no longer reachable',
      'Multithreading: running tasks concurrently with threads and executors',
    ],
    exampleLabel: 'Example, interface and polymorphism',
    exampleCode: `interface Shape {
    double area();
}

record Square(double side) implements Shape {
    public double area() { return side * side; }
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Square(4);
        System.out.println(s.area());  // 16.0
    }
}`,
  },
  lessons: [
    {
      title: 'Lesson 1: Your first program and how it runs',
      summary:
        'Every Java program is built out of classes, and execution starts in a method called main (the front door the JVM enters through). Save as Main.java, compile with javac Main.java to get Main.class bytecode, then run java Main — that bytecode is the same on Windows, Linux and macOS (write once, run anywhere).',
      details: [
        'public makes the method visible to the JVM.',
        'static lets the JVM call it without first creating an object.',
        'void means it returns nothing.',
        'String[] args receives command-line arguments.',
        'System.out.println prints a line to standard output.',
      ],
      codeBlocks: [
        {
          code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Placement Bridge");
    }
}`,
          output: 'Hello, Placement Bridge',
        },
      ],
      commonMistakes: [
        'Naming a public class differently from its file',
        'Writing string or system in lowercase. Java is case sensitive',
        'Forgetting the semicolon at the end of a statement',
      ],
    },
    {
      title: 'Lesson 2: Variables, data types and operators',
      summary:
        'Java has eight primitive types, and everything else is a reference type. Widening (int to long, int to double) happens automatically; narrowing (double to int) needs a cast and drops information ((int) 9.99 is 9).',
      tables: [
        {
          headers: ['Type', 'Size', 'Holds', 'Example'],
          rows: [
            ['byte', '8 bits', '-128 to 127', 'byte b = 10;'],
            ['short', '16 bits', '-32,768 to 32,767', 'short s = 500;'],
            ['int', '32 bits', 'about ±2.1 billion', 'int age = 21;'],
            ['long', '64 bits', 'very large integers', 'long n = 9000000000L;'],
            ['float', '32 bits', 'decimal, about 7 digits', 'float f = 3.14f;'],
            ['double', '64 bits', 'decimal, about 15 digits', 'double cgpa = 8.75;'],
            ['char', '16 bits', 'one UTF-16 code unit', "char g = 'A';"],
            ['boolean', 'JVM dependent', 'true or false', 'boolean ok = true;'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `int a = 7, b = 2;
System.out.println(a / b);           // 3   integer division
System.out.println(a % b);           // 1   remainder
System.out.println(a / 2.0);         // 3.5 one side is double
System.out.println((double) a / b);  // 3.5 explicit cast

int max = Integer.MAX_VALUE;
System.out.println(max + 1);         // -2147483648 overflow
System.out.println((long) max + 1);  // 2147483648`,
        },
      ],
      commonMistakes: [
        'Expecting 5 / 2 to be 2.5',
        'Computing a large product in int and only then storing it in a long. The overflow has already happened',
        'Comparing doubles with ==. 0.1 + 0.2 == 0.3 is false. Compare with a small tolerance',
      ],
    },
    {
      title: 'Lesson 3: Conditions, loops and input',
      summary:
        'Use if/else and switch (Java 14+ switch expressions return a value and need no break). Java has four loop forms: for, while, do-while, and enhanced for-each. Pattern printing uses an outer loop for rows and an inner loop for row contents.',
      codeBlocks: [
        {
          label: 'Scanner input & conditions',
          code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int marks = in.nextInt();

        if (marks >= 75) System.out.println("Distinction");
        else if (marks >= 40) System.out.println("Pass");
        else System.out.println("Fail");
    }
}`,
        },
        {
          label: 'Loops, modern switch, and pyramid pattern',
          code: `for (int i = 1; i <= 3; i++) System.out.print(i + " ");       // 1 2 3
int j = 3;
while (j > 0) { System.out.print(j + " "); j--; }             // 3 2 1
int k = 10;
do { System.out.print(k); } while (k < 5);                    // 10 (runs once)
for (String city : new String[]{"Pune", "Delhi"})
    System.out.print(city + " ");                             // Pune Delhi

int day = 6;
String type = switch (day) {
    case 6, 7 -> "Weekend";
    default -> "Weekday";
};
System.out.println(type);                                     // Weekend

for (int row = 1; row <= 4; row++) {
    System.out.println(" ".repeat(4 - row) + "*".repeat(2 * row - 1));
}`,
          output: `   *
  ***
 *****
*******`,
        },
      ],
      commonMistakes: [
        'A stray semicolon after if (x > 5); which gives the if an empty body',
        'Off-by-one errors from mixing up < and <=',
        'Calling nextLine() right after nextInt() and getting an empty string, because the newline was still waiting in the input',
      ],
    },
    {
      title: 'Lesson 4: Methods, arrays and strings',
      summary:
        'Java always passes arguments by value — for objects and arrays, the value passed is a copy of the reference, so a method can mutate contents but cannot rebind the caller’s variable. Arrays have fixed length (arr.length). Strings are immutable; use StringBuilder when building text in a loop to avoid O(n²) copying.',
      codeBlocks: [
        {
          label: 'Pass by value of reference & Arrays',
          code: `static void change(int[] arr) {
    arr[0] = 99;           // visible to the caller
    arr = new int[]{0};    // not visible to the caller
}

public static void main(String[] args) {
    int[] data = {1, 2, 3};
    change(data);
    System.out.println(data[0]);  // 99

    int[] marks = {72, 88, 65, 91};
    java.util.Arrays.sort(marks);
    System.out.println(java.util.Arrays.toString(marks)); // [65, 72, 88, 91]
    System.out.println(marks.length);                     // 4

    int[][] grid = new int[3][4];
    System.out.println(grid.length + " x " + grid[0].length); // 3 x 4
}`,
        },
        {
          label: 'String methods and StringBuilder',
          code: `String s = "placement";
System.out.println(s.length());       // 9
System.out.println(s.charAt(0));      // p
System.out.println(s.substring(0, 5));// place
System.out.println(s.indexOf("ment"));// 5
System.out.println(s.toUpperCase());  // PLACEMENT
System.out.println(s);                // placement (unchanged)

StringBuilder sb = new StringBuilder();
for (char c = 'a'; c <= 'e'; c++) sb.append(c);
System.out.println(sb.reverse());     // edcba`,
        },
      ],
      commonMistakes: [
        'Accessing arr[arr.length], which throws ArrayIndexOutOfBoundsException',
        'Writing arr.length() or s.length. Arrays use the field, strings use the method',
        'Comparing strings with == instead of equals',
      ],
    },
    {
      title: 'Lesson 5: Classes, objects and constructors',
      summary:
        'A class is a blueprint and an object is built from it. Constructors share the class name, have no return type, and run on new. this refers to the current object. Instance fields belong to each object; static fields belong to the class. Access levels from most to least restrictive: private, package-private (no keyword), protected, public.',
      codeBlocks: [
        {
          code: `class Account {
    private static int count = 0;       // shared by all accounts
    private final String owner;         // cannot be reassigned
    private double balance;

    Account(String owner, double opening) {
        this.owner = owner;
        this.balance = opening;
        count++;
    }

    void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        balance += amount;
    }

    double getBalance() { return balance; }
    static int getCount() { return count; }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account("Asha", 1000);
        Account b = new Account("Ben", 500);
        a.deposit(250);
        System.out.println(a.getBalance());         // 1250.0
        System.out.println(b.getBalance());         // 500.0
        System.out.println(Account.getCount());     // 2
    }
}`,
        },
      ],
      commonMistakes: [
        'Writing void Account(...), which creates an ordinary method instead of a constructor',
        'Writing owner = owner in a constructor without this',
        'Trying to use an instance field from a static method without an object',
      ],
    },
    {
      title: 'Lesson 6: Inheritance, polymorphism and interfaces',
      summary:
        'Inheritance models an is-a relationship; polymorphism means the same call does different things depending on the actual object. Overloading is resolved at compile time; overriding is resolved at runtime. An interface describes what a class can do without saying what it is.',
      codeBlocks: [
        {
          label: 'Abstract class and runtime polymorphism',
          code: `abstract class Employee {
    protected String name;
    Employee(String name) { this.name = name; }
    abstract int salary();
    public String toString() { return name + " earns " + salary(); }
}

class Intern extends Employee {
    Intern(String name) { super(name); }
    @Override int salary() { return 15000; }
}

class Developer extends Employee {
    Developer(String name) { super(name); }
    @Override int salary() { return 60000; }
}

public class Main {
    public static void main(String[] args) {
        Employee[] team = { new Intern("Riya"), new Developer("Kabir") };
        for (Employee e : team) System.out.println(e);
    }
}`,
          output: `Riya earns 15000
Kabir earns 60000`,
        },
        {
          label: 'Interface with default method',
          code: `interface Payable {
    void pay(int amount);
    default String currency() { return "INR"; }
}

class Upi implements Payable {
    public void pay(int amount) {
        System.out.println("Paid " + amount + " " + currency() + " by UPI");
    }
}
// new Upi().pay(499); -> Paid 499 INR by UPI`,
        },
      ],
      commonMistakes: [
        'Leaving out @Override, so a typo silently creates a new method',
        'Making an implemented interface method less visible than public',
        'Using inheritance only to reuse code. If it is a has-a relationship (a car has an engine), use a field',
      ],
    },
    {
      title: 'Lesson 7: Exception handling',
      summary:
        'An exception is an event that interrupts normal flow. Throwable has two branches: Error (serious JVM problems like OutOfMemoryError) and Exception. Checked exceptions (like IOException) must be caught or declared with throws; unchecked exceptions extend RuntimeException (like NullPointerException). Use try-with-resources to close resources automatically.',
      codeBlocks: [
        {
          code: `public class Main {
    static int divide(int a, int b) { return a / b; }

    public static void main(String[] args) {
        try {
            System.out.println(divide(10, 0));
        } catch (ArithmeticException e) {
            System.out.println("Cannot divide: " + e.getMessage());
        } finally {
            System.out.println("Done");
        }
    }
}`,
          output: `Cannot divide: / by zero
Done`,
        },
        {
          label: 'Custom exception and try-with-resources',
          code: `class LowBalanceException extends Exception {
    LowBalanceException(String msg) { super(msg); }
}

try (var reader = new java.io.BufferedReader(new java.io.FileReader("data.txt"))) {
    System.out.println(reader.readLine());
} catch (java.io.IOException e) {
    System.out.println("Could not read the file");
}`,
        },
      ],
      commonMistakes: [
        'An empty catch block, which hides the failure',
        "Catching Exception before a more specific type. The later catch becomes unreachable and the code won't compile",
        'Returning from inside finally, which discards any exception in flight',
      ],
    },
    {
      title: 'Lesson 8: The Collections Framework and generics',
      summary:
        'Collections are resizable, ready-made data structures. Generics (in angle brackets) tell the compiler what type they hold.',
      tables: [
        {
          headers: ['Need', 'Use', 'Typical cost'],
          rows: [
            ['Ordered list with index access', 'ArrayList', 'O(1) get'],
            ['Unique items, order irrelevant', 'HashSet', 'O(1) average lookup'],
            ['Key to value', 'HashMap', 'O(1) average get'],
            ['Keys kept sorted', 'TreeMap', 'O(log n) get'],
            ['Stack or queue', 'ArrayDeque', 'O(1) at both ends'],
            ['Always take the smallest next', 'PriorityQueue', 'O(log n) remove'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("Zoya", "Amit", "Neha"));
        Collections.sort(names);
        System.out.println(names);                  // [Amit, Neha, Zoya]

        Set<Integer> ids = new HashSet<>();
        System.out.println(ids.add(7));             // true
        System.out.println(ids.add(7));             // false

        Map<Character, Integer> freq = new TreeMap<>();
        for (char c : "banana".toCharArray()) freq.merge(c, 1, Integer::sum);
        System.out.println(freq);                   // {a=3, b=1, n=2}

        PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 3));
        System.out.println(pq.poll());              // 1
    }
}`,
        },
      ],
      commonMistakes: [
        'Modifying a list inside a for-each loop over it, which typically throws ConcurrentModificationException. Use removeIf',
        'Using your own class as a HashMap key without overriding both equals and hashCode',
        'Calling add on a list from List.of, which is immutable',
      ],
    },
    {
      title: 'Lesson 9: Lambdas, streams and threads',
      summary:
        'A lambda is a short function; a stream is an assembly line for data (filter, sort, map, collect). A thread is an independent path of execution — two threads updating one plain int can race because count++ is read-add-write; use synchronized, locks or AtomicInteger.',
      codeBlocks: [
        {
          label: 'Streams and lambdas',
          code: `import java.util.*;
import java.util.stream.*;

record Student(String name, int marks) {}

public class Main {
    public static void main(String[] args) {
        List<Student> all = List.of(
            new Student("Asha", 88), new Student("Ben", 35), new Student("Chitra", 95));

        List<String> passed = all.stream()
            .filter(s -> s.marks() >= 40)
            .sorted(Comparator.comparingInt(Student::marks).reversed())
            .map(Student::name)
            .collect(Collectors.toList());

        System.out.println(passed);  // [Chitra, Asha]
    }
}`,
        },
        {
          label: 'Thread-safe AtomicInteger',
          code: `import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger count = new AtomicInteger();
        Runnable job = () -> { for (int i = 0; i < 10000; i++) count.incrementAndGet(); };
        Thread t1 = new Thread(job), t2 = new Thread(job);
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println(count.get());  // 20000
    }
}`,
        },
      ],
      commonMistakes: [
        'Reusing a stream after a terminal operation such as collect',
        'Calling run() instead of start(), which runs the code on the current thread',
        'Two threads taking the same two locks in opposite order, which can deadlock',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'What is the difference between final, finally and finalize?',
      a: 'final prevents reassignment, overriding or inheritance. finally is a block that runs after try/catch. finalize is a deprecated method once called before garbage collection.',
    },
    {
      q: 'Can you override a static method?',
      a: "No. A static method with the same signature in a subclass hides the parent's method.",
    },
    {
      q: 'What is the String pool?',
      a: 'An area where the JVM keeps one shared copy of each string literal.',
    },
    {
      q: 'ArrayList vs LinkedList?',
      a: 'ArrayList has O(1) index access. LinkedList has O(1) insertion at the ends but O(n) index access.',
    },
    {
      q: 'How does HashMap work?',
      a: "It uses the key's hash to pick a bucket. Colliding entries form a chain, which can become a balanced tree when it grows long.",
    },
    {
      q: 'StringBuilder vs StringBuffer?',
      a: 'Both are mutable. StringBuffer methods are synchronized, so StringBuilder is usually faster in single-threaded code.',
    },
    {
      q: 'What is the diamond problem?',
      a: 'Ambiguity from inheriting the same method along two paths. Java forbids multiple class inheritance, and requires a class to override conflicting default methods from two interfaces.',
    },
    {
      q: 'What is autoboxing?',
      a: 'Automatic conversion between a primitive and its wrapper, such as int and Integer. Unboxing a null throws NullPointerException.',
    },
    {
      q: 'What does volatile do?',
      a: 'It makes writes to a variable visible to other threads. It does not make compound operations such as count++ atomic.',
    },
    {
      q: 'What is a record?',
      a: 'A concise class for immutable data, standard since Java 16. It generates the constructor, accessors, equals, hashCode and toString.',
    },
  ],
  howChallengesAreSolved: [
    'Uppercase Counter: stream the characters and count those passing Character::isUpperCase.',
    'Username Generator: lowercase the name, split on spaces, join with a dot.',
    'Cart Total: split the line, parse each price with Integer.parseInt, and sum.',
    'Leap Year: divisible by 4 and not by 100, or divisible by 400. So 1900 is common and 2000 is leap.',
    'Phone Masker: repeat * for length - 4 characters, then append the last four.',
    'Missing Seat: the sum of 0..n is n(n + 1)/2. Subtract the given numbers and the missing one remains.',
    'Title Case: for each word, uppercase the first letter, lowercase the rest, and build with StringBuilder.',
    'Stock Profit: in one pass, track the lowest price so far and the best price - lowest.',
    'Word Frequency: a TreeMap with merge counts words and keeps them alphabetical.',
    'Roman Numeral Decoder: read right to left. Subtract a symbol if it is smaller than the one after it, otherwise add it.',
  ],
  interviewQuestions: [
    {
      q: '== vs equals()?',
      a: '== compares references for objects. equals() compares content when the class implements it.',
    },
    {
      q: 'Why are Strings immutable?',
      a: 'It makes them safe to share, cache and use as hash keys.',
    },
    {
      q: 'Interface vs abstract class?',
      a: 'A class can implement many interfaces but extend only one class. Abstract classes can hold instance state.',
    },
  ],
};
