import { SkillLearningContent } from './types';

export const cppData: SkillLearningContent = {
  skill: 'C++',
  whatItIs:
    'C++ extends C with classes, templates and a large standard library. It was created by Bjarne Stroustrup and is popular for competitive programming, games and high-performance systems.',
  howItWorks: {
    summary: 'Core C++ pillars and standard library features:',
    keyPoints: [
      'OOP: encapsulation hides data, inheritance reuses code, polymorphism lets one interface behave differently, abstraction exposes only what matters',
      'References: an alias for an existing variable',
      'Constructors and destructors: run when an object is created and destroyed (the basis of RAII)',
      'Templates: one function or class that works for many types',
      'STL: vector, string, map, set, stack, queue and algorithms like sort',
    ],
    exampleLabel: 'Example, a class using the STL',
    exampleCode: `#include <bits/stdc++.h>
using namespace std;

class Student {
    vector<int> marks;               // private data
public:
    void add(int m) { marks.push_back(m); }
    int best() const { return *max_element(marks.begin(), marks.end()); }
};

int main() {
    Student s;
    s.add(72);
    s.add(91);
    cout << s.best();                // 91
}`,
  },
  lessons: [
    {
      title: 'Lesson 1: From C to C++',
      summary:
        'C++ keeps most of C and adds classes, templates, and a standard library of ready-made containers. If C gives you bricks and cement, C++ also gives you pre-built doors and windows. Compile with: g++ -std=c++17 -Wall main.cpp -o main. Note that cin >> stops at whitespace; use getline(cin, line) for full lines.',
      tables: [
        {
          headers: ['Task', 'C', 'C++'],
          rows: [
            ['Print', 'printf', 'cout <<'],
            ['Read', 'scanf', 'cin >>'],
            ['Text', 'char arrays', 'std::string'],
            ['Growable array', 'malloc and realloc', 'std::vector'],
            ['Heap object', 'malloc and free', 'Smart pointers, or new and delete'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int year;
    cin >> name >> year;
    cout << name << " graduates in " << year << "\\n";
}`,
          output: 'Asha graduates in 2027   (for input: Asha 2027)',
        },
      ],
      commonMistakes: [
        'Mixing cin >> n and then getline. The newline left behind by >> makes getline read an empty line. Call cin.ignore() between them',
        'Saying C++ is a strict superset of C. Some valid C does not compile as C++',
      ],
    },
    {
      title: 'Lesson 2: References, functions and overloading',
      summary:
        'A reference is an alias for an existing variable. Take parameters as int x (copy for small values), int& x (original, may modify), or const string& s (read-only reference, avoids copying large objects). Function overloading lets several functions share a name with different parameter types/counts (compile-time polymorphism), and default arguments fill omitted values.',
      codeBlocks: [
        {
          label: 'Pass by value vs pass by reference',
          code: `#include <iostream>
using namespace std;

void byValue(int x) { x += 10; }
void byReference(int& x) { x += 10; }

int main() {
    int score = 50;
    byValue(score);
    cout << score << "\\n";
    byReference(score);
    cout << score << "\\n";
}`,
          output: `50
60`,
        },
        {
          label: 'Function overloading and default arguments',
          code: `#include <iostream>
#include <string>
using namespace std;

int area(int side) { return side * side; }
int area(int length, int width) { return length * width; }

string greet(const string& name, const string& word = "Hello") {
    return word + ", " + name;
}

int main() {
    cout << area(4) << "\\n";
    cout << area(4, 6) << "\\n";
    cout << greet("Ravi") << "\\n";
    cout << greet("Ravi", "Welcome") << "\\n";
}`,
          output: `16
24
Hello, Ravi
Welcome, Ravi`,
        },
      ],
      commonMistakes: [
        'Returning a reference to a local variable. It is destroyed when the function ends',
        'Trying to overload on return type alone, which is not allowed',
        "Forgetting & and wondering why the caller's variable never changes",
      ],
    },
    {
      title: 'Lesson 3: Classes, objects and encapsulation',
      summary:
        'A class is a blueprint and an object is built from it. Encapsulation keeps data private and allows changes only through methods that enforce rules (like using ATM buttons instead of reaching inside the machine). Inside a method, this is a pointer to the current object; static members belong to the class itself.',
      tables: [
        {
          headers: ['Specifier', 'Same class', 'Derived class', 'Outside code'],
          rows: [
            ['private', 'Yes', 'No', 'No'],
            ['protected', 'Yes', 'Yes', 'No'],
            ['public', 'Yes', 'Yes', 'Yes'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `#include <iostream>
using namespace std;

class Account {
    int balance = 0;
public:
    void deposit(int amount) { if (amount > 0) balance += amount; }
    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
    int getBalance() const { return balance; }
};

int main() {
    Account a;
    a.deposit(1000);
    cout << boolalpha << a.withdraw(1500) << "\\n";
    cout << a.withdraw(400) << "\\n";
    cout << a.getBalance() << "\\n";
}`,
          output: `false
true
600`,
        },
      ],
      commonMistakes: [
        'Making every field public, which lets any code put the object in an invalid state',
        "Forgetting the semicolon after the class's closing brace",
        'Confusing class and struct. In C++ the main difference is default access: private for class, public for struct',
      ],
    },
    {
      title: 'Lesson 4: Constructors, destructors and RAII',
      summary:
        'A constructor sets up an object when created; a destructor cleans up when its life ends (local objects are destroyed in reverse order of construction). Member initialiser lists (: user(u)) are required for const and reference members. RAII (resource acquisition is initialisation) acquires a resource in the constructor and releases it in the destructor (like a hotel key card). If you write a custom destructor, copy constructor, or copy assignment operator, you almost certainly need all three (Rule of Three).',
      details: [
        'Constructor types: Default (no args), Parameterised, Copy T(const T&), Move T(T&&).',
        'Shallow copy copies raw pointer addresses (double free risk); deep copy duplicates the data.',
      ],
      codeBlocks: [
        {
          code: `#include <iostream>
#include <string>
using namespace std;

class Session {
    string user;
public:
    Session(string u) : user(u) { cout << user << " logged in\\n"; }
    ~Session() { cout << user << " logged out\\n"; }
};

int main() {
    Session a("Asha");
    {
        Session b("Ben");
        cout << "both active\\n";
    }
    cout << "end of main\\n";
}`,
          output: `Asha logged in
Ben logged in
both active
Ben logged out
end of main
Asha logged out`,
        },
      ],
      commonMistakes: [
        'Writing a return type on a constructor. It has none',
        'Managing memory by hand in a class when a vector or string member would do it for you',
      ],
    },
    {
      title: 'Lesson 5: Inheritance and polymorphism',
      summary:
        'Inheritance lets one class build on another; polymorphism lets code call the same method on different objects and get behaviour suited to each. Compilers implement virtual dispatch with a vtable and a hidden vptr. The diamond problem (inheriting a shared base twice) is solved with virtual inheritance.',
      details: [
        'virtual: tells C++ to choose the method at runtime based on the real type.',
        '= 0: makes the function pure virtual, making the class abstract.',
        'override: compiler-checked method overriding.',
        'virtual destructor: ensures derived objects are destroyed properly through a base pointer.',
      ],
      codeBlocks: [
        {
          code: `#include <iostream>
#include <memory>
#include <vector>
using namespace std;

class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};

class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};

class Triangle : public Shape {
    double b, h;
public:
    Triangle(double b, double h) : b(b), h(h) {}
    double area() const override { return 0.5 * b * h; }
};

int main() {
    vector<unique_ptr<Shape>> shapes;
    shapes.push_back(make_unique<Rectangle>(4, 5));
    shapes.push_back(make_unique<Triangle>(6, 3));
    for (const auto& s : shapes) cout << s->area() << "\\n";
}`,
          output: `20
9`,
        },
      ],
      commonMistakes: [
        'Omitting the virtual destructor in a polymorphic base class',
        'Storing derived objects by value in a vector<Base>. The derived part is cut off (object slicing)',
        'Using inheritance for a has-a relationship. A car has an engine, so the engine should be a member',
      ],
    },
    {
      title: 'Lesson 6: Templates',
      summary:
        'A template is code with a blank left for the type (like a printed certificate with a space for the name). The compiler generates a separate version for each type used (instantiation) at compile time with zero runtime overhead. vector<int>, map<string, int> and pair<int, int> are all class templates.',
      codeBlocks: [
        {
          code: `#include <iostream>
#include <string>
using namespace std;

template <typename T>
T largest(T a, T b) { return a > b ? a : b; }

template <typename T>
class Box {
    T item;
public:
    Box(T x) : item(x) {}
    T get() const { return item; }
};

int main() {
    cout << largest(7, 3) << "\\n";
    cout << largest(2.5, 9.1) << "\\n";
    cout << largest(string("apple"), string("mango")) << "\\n";
    Box<int> b(42);
    cout << b.get() << "\\n";
}`,
          output: `7
9.1
mango
42`,
        },
      ],
      commonMistakes: [
        'Calling largest(7, 3.5). T cannot be both int and double. Write largest<double>(7, 3.5)',
        'Defining a template in a .cpp file and using it from another. The full definition normally belongs in the header',
        'Panicking at long template error messages. Read the first error and find the line in your own code',
      ],
    },
    {
      title: 'Lesson 7: STL containers',
      summary:
        'The Standard Template Library provides ready-made data structures. Quick guide: need arrival order -> queue; most recent -> stack; best item so far -> priority_queue; counts by key -> map/unordered_map; seen values -> set.',
      tables: [
        {
          headers: ['Container', 'Behaves like', 'Key operations', 'Cost'],
          rows: [
            ['vector', 'Growable array', 'push_back, []', 'Amortised O(1) append, O(1) access'],
            ['deque', 'Double-ended queue', 'push_front, push_back', 'O(1) at both ends'],
            ['stack', 'Pile of plates', 'push, pop, top', 'O(1)'],
            ['queue', 'Ticket line', 'push, pop, front', 'O(1)'],
            ['priority_queue', 'Max-heap by default', 'push, pop, top', 'O(log n) push and pop'],
            ['set', 'Sorted unique values', 'insert, count, erase', 'O(log n)'],
            ['map', 'Sorted dictionary', '[], find', 'O(log n)'],
            ['unordered_map', 'Hash table', '[], find', 'O(1) average, O(n) worst'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `#include <iostream>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 2, 8};
    v.push_back(1);
    cout << v.size() << " " << v.back() << "\\n";

    set<int> s = {3, 1, 3, 2};
    for (int x : s) cout << x << " ";
    cout << "\\n";

    map<string, int> votes;
    for (string w : {"java", "cpp", "cpp"}) votes[w]++;
    for (auto& [lang, n] : votes) cout << lang << "=" << n << " ";
    cout << "\\n";

    priority_queue<int> pq;
    for (int x : {40, 90, 10}) pq.push(x);
    cout << pq.top() << "\\n";

    priority_queue<int, vector<int>, greater<int>> minq;
    for (int x : {40, 90, 10}) minq.push(x);
    cout << minq.top() << "\\n";
}`,
          output: `4 1
1 2 3
cpp=2 java=1
90
10`,
        },
      ],
      commonMistakes: [
        'Calling top() or pop() on an empty container (undefined behaviour)',
        'Using m[key] to test whether a key exists (it inserts the key). Use m.count(key) or m.find(key)',
        'Keeping an iterator or reference into a vector across a push_back, which may move the elements',
      ],
    },
    {
      title: 'Lesson 8: Iterators, algorithms and lambdas',
      summary:
        'An iterator is a position in a container (v.begin() to v.end()). Functions in <algorithm> and <numeric> take iterator pairs so one function works on many containers. A lambda has the form [capture](params) { body }. Algorithms worth memorising: sort, reverse, find, count, count_if, max_element, min_element, accumulate, binary_search, lower_bound, unique, next_permutation.',
      codeBlocks: [
        {
          code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>
using namespace std;

struct Student { string name; int marks; };

int main() {
    vector<Student> s = {{"Asha", 88}, {"Ben", 42}, {"Chitra", 95}, {"Dev", 67}};
    sort(s.begin(), s.end(), [](const Student& a, const Student& b) {
        return a.marks > b.marks;
    });
    for (auto& x : s) cout << x.name << " ";
    cout << "\\n";

    int passed = count_if(s.begin(), s.end(), [](const Student& x) { return x.marks >= 50; });
    cout << passed << "\\n";

    vector<int> nums = {4, 1, 3, 2};
    cout << accumulate(nums.begin(), nums.end(), 0) << "\\n";
    sort(nums.begin(), nums.end());
    cout << boolalpha << binary_search(nums.begin(), nums.end(), 3) << "\\n";
}`,
          output: `Chitra Asha Dev Ben
3
10
true`,
        },
      ],
      commonMistakes: [
        'Calling binary_search or lower_bound on unsorted data',
        'Writing a comparator with <=. A comparator must return false for equal elements',
        'Expecting remove_if to shrink a vector. It only moves elements, so follow it with erase',
        'Passing 0 to accumulate for a vector of doubles, which sums in int. Pass 0.0',
      ],
    },
    {
      title: 'Lesson 9: Smart pointers and exception handling',
      summary:
        'Smart pointers from <memory> apply RAII to heap objects and delete them automatically. Exceptions separate error handling from the normal path using throw, try and catch; as an exception unwinds the stack, destructors of local objects still run (RAII-safe).',
      tables: [
        {
          headers: ['Type', 'Ownership', 'Use when'],
          rows: [
            ['unique_ptr', 'Exactly one owner, can be moved but not copied', 'The default choice'],
            ['shared_ptr', 'Several owners, freed when the last one goes', 'Ownership is truly shared'],
            ['weak_ptr', 'Observes without owning', 'Breaking cycles between shared_ptrs'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'unique_ptr and shared_ptr',
          code: `#include <iostream>
#include <memory>
using namespace std;

int main() {
    unique_ptr<int> a = make_unique<int>(10);
    unique_ptr<int> b = move(a);
    cout << boolalpha << (a == nullptr) << " " << *b << "\\n";

    shared_ptr<int> x = make_shared<int>(5);
    {
        shared_ptr<int> y = x;
        cout << x.use_count() << "\\n";
    }
    cout << x.use_count() << "\\n";
}`,
          output: `true 10
2
1`,
        },
        {
          label: 'Exceptions with try/catch',
          code: `#include <iostream>
#include <stdexcept>
using namespace std;

double average(int total, int count) {
    if (count == 0) throw invalid_argument("count cannot be zero");
    return static_cast<double>(total) / count;
}

int main() {
    try {
        cout << average(90, 4) << "\\n";
        cout << average(90, 0) << "\\n";
    } catch (const invalid_argument& e) {
        cout << "Error: " << e.what() << "\\n";
    }
}`,
          output: `22.5
Error: count cannot be zero`,
        },
      ],
      commonMistakes: [
        'Catching exceptions by value. Catch by const reference',
        'Creating two separate shared_ptrs from the same raw pointer, which leads to a double delete',
        'Letting an exception escape a destructor',
      ],
    },
    {
      title: 'Lesson 10: C++ for coding rounds',
      summary:
        'Start from constraints to pick the right complexity. Use ios::sync_with_stdio(false); cin.tie(nullptr); for fast I/O (and do not mix cin/cout with scanf/printf afterward).',
      details: [
        'Checklist before Submit:',
        '1. Can any sum or product exceed about 2 × 10^9? Use long long.',
        '2. Does it work for n = 0 and n = 1?',
        '3. Are all values equal, or all negative, in some test?',
        '4. Are containers cleared between test cases?',
        '5. Is the output format exact, including spaces and newlines?',
      ],
      tables: [
        {
          headers: ['Input size n', 'Complexity that usually fits'],
          rows: [
            ['Up to 20', 'O(2ⁿ)'],
            ['Up to 500', 'O(n³)'],
            ['Up to 5,000', 'O(n²)'],
            ['Up to 1,000,000', 'O(n) or O(n log n)'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Two Sum in O(n) average with unordered_map',
          code: `#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

pair<int, int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(target - a[i]);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {-1, -1};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    auto [i, j] = twoSum({11, 4, 7, 9}, 16);
    cout << i << " " << j << "\\n";
}`,
          output: '2 3',
        },
      ],
      commonMistakes: [
        'Comparing int i with v.size() - 1 when v is empty. size() is unsigned, so subtraction wraps to a huge number',
        'Using endl inside a large loop (flushes every time); "\\n" is much faster',
        "Relying on bits/stdc++.h in an interview without knowing it is specific to GCC's standard library",
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'Overloading vs overriding?',
      a: 'Overloading is several functions with one name and different parameters, resolved at compile time. Overriding is a derived class replacing a virtual function, resolved at runtime.',
    },
    {
      q: 'What is an abstract class?',
      a: 'A class with at least one pure virtual function. It cannot be instantiated.',
    },
    {
      q: 'Can a constructor be virtual?',
      a: 'No. A destructor can be, and should be in a polymorphic base class.',
    },
    {
      q: 'new vs malloc?',
      a: 'new allocates and calls the constructor, and throws bad_alloc on failure by default. malloc only allocates raw bytes and returns NULL on failure.',
    },
    {
      q: 'What is a friend function?',
      a: 'A non-member function that a class has granted access to its private and protected members.',
    },
    {
      q: 'What are move semantics?',
      a: 'Transferring resources from an object that will no longer be used instead of copying them, which makes operations on large objects cheaper.',
    },
    {
      q: 'vector size vs capacity?',
      a: 'Size is the number of elements it holds. Capacity is how many it can hold before it must reallocate.',
    },
    {
      q: 'What is constexpr?',
      a: 'A keyword for values and functions that can be evaluated at compile time.',
    },
    {
      q: 'What is the difference between nullptr and NULL?',
      a: 'nullptr has its own type and converts only to pointer types. NULL is a macro that may be an integer, which can select the wrong overload.',
    },
    {
      q: 'Name the four pillars of OOP.',
      a: 'Encapsulation, abstraction, inheritance and polymorphism.',
    },
  ],
  howChallengesAreSolved: [
    'Reverse Words: read words with istringstream and put each new word in front of the result.',
    'Word Count: >> skips extra spaces automatically, so count successful reads.',
    'First Unique Character: scan left to right and return the first character whose count is 1.',
    'Armstrong Number: raise each digit to the digit count and compare the sum. 153 = 1³ + 5³ + 3³.',
    'Time Formatter: hours = n / 3600, minutes = n / 60 % 60, seconds = n % 60, each padded to two digits.',
    'Vowel Remover: the erase-remove idiom with a lambda that identifies vowels.',
    'Collatz Steps: loop until n is 1, halving even values and applying 3n + 1 to odd ones.',
    'Largest Number Builder: sort the digits in descending order.',
    'Longest Word: keep the longest word seen, replacing it only for a strictly longer one.',
    'Postfix Calculator: push numbers on a stack. On an operator, pop two, calculate and push the result.',
  ],
  interviewQuestions: [
    {
      q: 'Pointer vs reference?',
      a: 'A pointer can be null and reassigned. A reference must bind to an object and cannot be rebound.',
    },
    {
      q: 'What is a virtual function?',
      a: "A method resolved at runtime, so a base pointer calls the derived class's version.",
    },
    {
      q: 'map vs unordered_map?',
      a: 'map is ordered with O(log n) operations. unordered_map is a hash table with O(1) average operations.',
    },
  ],
};
