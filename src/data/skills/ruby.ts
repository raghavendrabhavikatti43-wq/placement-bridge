import { SkillLearningContent } from './types';

export const rubyData: SkillLearningContent = {
  skill: 'Ruby',
  whatItIs:
    'Ruby is a dynamic, object-oriented language created by Yukihiro Matsumoto and released in 1995. It is best known for Ruby on Rails, the framework behind products such as GitHub and Shopify.',
  howItWorks: {
    summary:
      'Everything in Ruby is an object, including numbers, and a method returns its last expression automatically. Core topics:',
    keyPoints: [
      'Data types: strings, symbols (:name), arrays, hashes, ranges',
      'Blocks: chunks of code passed to methods with { } or do ... end',
      'Enumerable: map, select, reduce, group_by and more',
      'Classes and modules: classes create objects, modules share behaviour as mixins',
      'Regular expressions: pattern matching with gsub and scan',
    ],
    exampleLabel: 'Example, blocks and Enumerable',
    exampleCode: `marks = [88, 42, 95, 67]

passed = marks.select { |m| m >= 50 }
puts passed.inspect        # [88, 95, 67]
puts passed.sum            # 250

5.times { |i| print i }    # 01234`,
  },
  lessons: [
    {
      title: 'Lesson 1: Setting up and writing your first program',
      summary:
        'Ruby is an interpreted language: save as hello.rb and run ruby hello.rb (or use irb for an interactive prompt). puts prints and adds a newline, print adds nothing, and p prints the inspected form (best for debugging). #{} is string interpolation in double-quoted strings only. gets reads a line including the newline, so chomp usually follows.',
      codeBlocks: [
        {
          code: `name = "Asha"
puts "Hello, #{name}!"
print "no newline "
p name`,
          output: `Hello, Asha!
no newline "Asha"`,
        },
        {
          label: 'Reading input with gets.chomp',
          code: `line = gets.chomp                     # one line of text
n = gets.to_i                         # one integer
nums = gets.split.map(&:to_i)         # a line of integers`,
        },
      ],
      commonMistakes: [
        'Using single quotes and expecting #{name} to be replaced',
        'Forgetting chomp, so gets == "yes" is false because the value is "yes\\n"',
      ],
    },
    {
      title: 'Lesson 2: Variables, numbers, strings and symbols',
      summary:
        'Ruby is dynamically typed and everything is an object, so even numbers have methods. A symbol (:status) is an immutable, reusable identifier (usual choice for hash keys). Methods ending in ? conventionally return true/false; methods ending in ! mutate in place (upcase vs upcase!).',
      tables: [
        {
          caption: 'The first character of a name tells you its scope',
          headers: ['Written as', 'Meaning'],
          rows: [
            ['total', 'Local variable'],
            ['@total', 'Instance variable of an object'],
            ['@@total', 'Class variable'],
            ['$total', 'Global variable'],
            ['TOTAL', 'Constant'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `puts 42.class       # Integer
puts 8.75.class     # Float
puts nil.class      # NilClass
puts 7 / 2          # 3
puts 7 / 2.0        # 3.5
puts 2 ** 10        # 1024
puts -7.abs         # 7

s = "placement bridge"
puts s.length                                # 16
puts s.upcase                                # PLACEMENT BRIDGE
puts s.reverse                               # egdirb tnemecalp
puts s.include?("bridge")                    # true
puts s.split.map(&:capitalize).join(" ")     # Placement Bridge
puts s[0, 5]                                 # place`,
        },
      ],
      commonMistakes: [
        'Writing "Age: " + 21, which raises TypeError. Use "Age: #{21}"',
        'Expecting 7 / 2 to be 3.5',
      ],
    },
    {
      title: 'Lesson 3: Conditions and loops',
      summary:
        'Only two values are false in Ruby: false and nil. Everything else is true, including 0 and "". case handles branches and works neatly with ranges (75..100 includes 100; 60...75 excludes 75). Iterator methods (times, upto, step) are more idiomatic than while. Inside a loop, break stops and next skips to the next round.',
      codeBlocks: [
        {
          code: `marks = 67
if marks >= 75
  puts "Distinction"
elsif marks >= 40
  puts "Pass"
else
  puts "Fail"
end
# Pass

puts "Eligible" if marks > 60               # one-line form
puts "Retry" unless marks >= 40             # prints nothing here
puts marks.even? ? "even" : "odd"           # odd

grade = case marks
        when 75..100 then "A"
        when 60...75 then "B"
        else "C"
        end
puts grade  # B

3.times { |i| print i, " " }                # 0 1 2
1.upto(4) { |n| print n, " " }              # 1 2 3 4
10.step(20, 5) { |n| print n, " " }         # 10 15 20`,
        },
      ],
      commonMistakes: [
        'Writing else if instead of elsif',
        'Assuming if count is false when count is 0. It is true. Write if count > 0',
        'Missing an end',
      ],
    },
    {
      title: 'Lesson 4: Arrays and hashes',
      summary:
        'An array is an ordered list and a hash is a set of key-value pairs. Hash.new(0) makes missing keys start at 0, and tally counts frequencies in one call (%w[a b a].tally gives {"a" => 2, "b" => 1}).',
      codeBlocks: [
        {
          code: `skills = ["C", "Java", "Ruby"]
skills << "SQL"
puts skills.length      # 4
puts skills.first       # C
puts skills[-1]         # SQL
p skills.sort           # ["C", "Java", "Ruby", "SQL"]
p skills.take(2)        # ["C", "Java"]
p [1, [2, [3]]].flatten # [1, 2, 3]
p [1, 2, 2, 3].uniq     # [1, 2, 3]

student = { name: "Asha", marks: 88 }
student[:city] = "Pune"
puts student[:name]                       # Asha
puts student.key?(:age)                   # false
puts student.fetch(:age, "unknown")       # unknown
student.each { |key, value| puts "#{key}: #{value}" }

counts = Hash.new(0)
"to be or not to be".split.each { |w| counts[w] += 1 }
puts counts["to"]                         # 2
puts counts["not"]                        # 1`,
          output: `name: Asha
marks: 88
city: Pune`,
        },
      ],
      commonMistakes: [
        'Mixing up student[:name] and student["name"]. A symbol key and a string key are different keys',
        'Writing Array.new(3, []), which puts the same inner array in all three slots. Use Array.new(3) { [] }',
      ],
    },
    {
      title: 'Lesson 5: Methods',
      summary:
        'A method is defined with def and closed with end. The value of the last expression is returned automatically. Supports default arguments, keyword arguments, splat (*prices), returning multiple values as an array, and arbitrary-precision integers (factorial(50) works without overflow).',
      codeBlocks: [
        {
          code: `def area(length, width = length)
  length * width
end
puts area(5)     # 25
puts area(5, 3)  # 15

def book(city:, seats: 1)
  "#{seats} seat(s) to #{city}"
end
puts book(city: "Delhi", seats: 2)  # 2 seat(s) to Delhi

def total(*prices)
  prices.sum
end
puts total(100, 250, 49)            # 399

def min_max(nums)
  [nums.min, nums.max]
end
low, high = min_max([7, 2, 9])
puts "#{low} to #{high}"            # 2 to 9

def factorial(n)
  return 1 if n <= 1
  n * factorial(n - 1)
end
puts factorial(20)                  # 2432902008176640000`,
        },
      ],
      commonMistakes: [
        'Ending a method with puts result and expecting it to return the result. puts returns nil',
        'Trying to read an outer local variable inside def. A method has its own scope, so pass the value in',
      ],
    },
    {
      title: 'Lesson 6: Blocks, procs, lambdas and Enumerable',
      summary:
        'A block is code handed to a method (run with yield). A proc or lambda stores code in a variable: a lambda checks its argument count and return leaves only the lambda; a proc is lenient about arguments and return leaves the enclosing method. Enumerable methods (map, select, reject, find, reduce, all?, partition, sort_by, each_slice) chain cleanly.',
      codeBlocks: [
        {
          code: `def twice
  yield 1
  yield 2
end
twice { |n| puts "Round #{n}" }  # Round 1 / Round 2

double = ->(x) { x * 2 }
puts double.call(6)              # 12

greet = proc { |name| "Hi #{name}" }
puts greet.call("Ben")           # Hi Ben

marks = [88, 35, 95, 67, 40]
p marks.map { |m| m + 5 }               # [93, 40, 100, 72, 45]
p marks.select { |m| m >= 60 }          # [88, 95, 67]
p marks.reject { |m| m >= 60 }          # [35, 40]
p marks.find { |m| m > 90 }             # 95
p marks.reduce(0) { |sum, m| sum + m }  # 325
p marks.all? { |m| m > 30 }             # true
p marks.partition { |m| m >= 60 }       # [[88, 95, 67], [35, 40]]
p marks.sort_by { |m| -m }              # [95, 88, 67, 40, 35]
p marks.each_slice(2).to_a              # [[88, 35], [95, 67], [40]]

top = marks.select { |m| m >= 60 }.sort.reverse.first(2)
p top  # [95, 88]`,
        },
      ],
      commonMistakes: [
        'Using each when you want a new array. each returns the original collection; use map',
        'Calling yield when no block was given. Check with block_given?',
      ],
    },
    {
      title: 'Lesson 7: Classes, inheritance and modules',
      summary:
        'initialize runs when new is called; attr_reader/attr_accessor generate getters/setters. < inherits from one superclass, and super calls the parent method. Modules share behaviour across unrelated classes: include adds instance methods, extend adds class/object methods. Methods are public by default; everything below private is internal.',
      codeBlocks: [
        {
          code: `class Employee
  attr_reader :name
  def initialize(name, base)
    @name = name
    @base = base
  end
  def salary; @base; end
  def to_s; "#{name} earns #{salary}"; end
end

class Manager < Employee
  def salary; super + 20_000; end
end

puts Employee.new("Riya", 40_000)
puts Manager.new("Kabir", 60_000)

module Printable
  def banner; "*** #{title} ***"; end
end

class Report
  include Printable
  def title = "Monthly Report"
end

puts Report.new.banner  # *** Monthly Report ***`,
          output: `Riya earns 40000
Kabir earns 80000`,
        },
      ],
      commonMistakes: [
        'Writing name = value inside a method to call a setter. Ruby creates a local variable; write self.name = value',
        'Using @@ class variables when unsure. They are shared with every subclass, which often surprises people',
      ],
    },
    {
      title: 'Lesson 8: Error handling and files',
      summary:
        'Ruby raises exceptions with raise and handles them with begin, rescue and ensure. Custom errors inherit from StandardError. File work is concise, and block form closes the file automatically.',
      codeBlocks: [
        {
          code: `def safe_divide(a, b)
  a / b
rescue ZeroDivisionError => e
  puts "Error: #{e.message}"
  nil
ensure
  puts "Attempt finished"
end

p safe_divide(10, 2)
p safe_divide(10, 0)`,
          output: `Attempt finished
5
Error: divided by 0
Attempt finished
nil`,
        },
        {
          label: 'Custom error, files & JSON',
          code: `class LowBalanceError < StandardError; end

begin
  raise LowBalanceError, "Only 50 left"
rescue LowBalanceError => e
  puts e.message  # Only 50 left
end

File.write("notes.txt", "line one\\nline two\\n")
File.foreach("notes.txt") { |line| puts line.chomp }
File.open("notes.txt", "a") { |f| f.puts "line three" }
puts File.readlines("notes.txt").size  # 3

require "json"
data = JSON.parse('{"name": "Asha", "solved": 12}')
puts data["solved"]  # 12`,
        },
      ],
      commonMistakes: [
        'Rescuing Exception, which also traps interrupts and exit signals. Rescue StandardError or something narrower',
        'A rescue that does nothing, leaving the failure invisible',
      ],
    },
    {
      title: 'Lesson 9: Regular expressions, gems and Rails',
      summary:
        'Regex building blocks: \\d digit, \\s whitespace, + one or more, * zero or more, {5} exactly five, \\A start of string, \\z end of string. Libraries are called gems (gem install, Gemfile, bundle install). Rails uses MVC: Router -> Controller -> Model (Active Record) -> View. Rails favours convention over configuration (Student model -> students table).',
      codeBlocks: [
        {
          code: `text = "Call 98765 or 12345 before 5"
p text.scan(/\\d{5}/)             # ["98765", "12345"]
puts text.sub(/\\d+/, "XXXXX")    # Call XXXXX or 12345 before 5
puts text.gsub(/\\d/, "#")        # Call ##### or ##### before #
puts "asha@college.in".match?(/\\A[^@\\s]+@[^@\\s]+\\z/)  # true

class StudentsController < ApplicationController
  def index
    @students = Student.where(placed: true).order(:name)
  end
end`,
        },
      ],
      commonMistakes: [
        'Validating input with ^ and $. In Ruby they match at line boundaries; use \\A and \\z',
        'Building SQL in Rails by interpolating user input, which allows SQL injection. Use where("name = ?", name)',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'nil?, empty? and blank??',
      a: 'nil? asks whether the value is nil, empty? whether a collection or string has no content, and blank? (from Rails) covers nil, empty and whitespace-only.',
    },
    {
      q: '== vs equal??',
      a: '== usually compares values. equal? checks whether both are the same object.',
    },
    {
      q: 'include vs extend?',
      a: 'include adds module methods to instances. extend adds them to the receiving object.',
    },
    {
      q: 'What do attr_reader, attr_writer and attr_accessor create?',
      a: 'A getter, a setter, and both.',
    },
    {
      q: 'map vs each?',
      a: 'map returns a new array of block results. each returns the original collection.',
    },
    {
      q: 'What is duck typing?',
      a: 'An object is usable if it responds to the needed methods, whatever its class.',
    },
    {
      q: 'What is monkey patching?',
      a: 'Reopening an existing class to add or change methods. It is powerful and can break other code.',
    },
    {
      q: 'What is method_missing?',
      a: 'A hook Ruby calls when an object receives a message it has no method for. It should be paired with respond_to_missing?.',
    },
    {
      q: 'What is the N+1 query problem in Rails?',
      a: 'Loading a list with one query and then running another query per item. includes preloads the association.',
    },
    {
      q: 'What does freeze do?',
      a: 'It prevents further modification of that object. It does not freeze the objects nested inside it.',
    },
  ],
  howChallengesAreSolved: [
    'Greeting Card: capitalize the name and place it in the message with #{} interpolation.',
    'Even Sum: convert to integers, select(&:even?), then sum.',
    'Shortest Word: min_by on length, with the index as the tie-breaker.',
    'Slug Maker: downcase, replace runs of non-alphanumeric characters with -, trim hyphens at the ends.',
    'Factorial: (1..n).reduce(1, :*) multiplies the range, and also gives 1 for n = 0.',
    'Email Domain Counter: take the part after @, downcase it, call uniq and count.',
    'Digit Product: split into characters, convert to integers, reduce(:*).',
    'Alternate Case: each_with_index, uppercasing even positions and lowercasing odd ones.',
    'Range Summary: chunk_while groups consecutive numbers, and each group prints as first-last.',
    'Isogram Check: scan out the letters and compare the list with its uniq version.',
  ],
  interviewQuestions: [
    {
      q: 'Symbol vs string?',
      a: 'A symbol is immutable and the same object every time it is used, which suits hash keys.',
    },
    {
      q: 'Block vs lambda?',
      a: 'A block is passed to a method call. A lambda is an object you can store, and it checks its argument count.',
    },
    {
      q: 'What is a mixin?',
      a: 'A module included in a class to add methods without using inheritance.',
    },
  ],
};
