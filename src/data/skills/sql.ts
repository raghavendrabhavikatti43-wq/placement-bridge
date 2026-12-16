import { SkillLearningContent } from './types';

export const sqlData: SkillLearningContent = {
  skill: 'SQL',
  whatItIs:
    'SQL (Structured Query Language) is the language for storing, reading and changing data in relational databases such as MySQL, PostgreSQL and SQLite. Almost every developer and analyst role expects it.',
  howItWorks: {
    summary:
      'Data lives in tables of rows and columns, linked by keys. A query is written starting with SELECT, but the database evaluates it logically in this order:',
    keyPoints: [
      '1. FROM and JOIN: pick and combine the tables',
      '2. WHERE: filter rows',
      '3. GROUP BY: form groups',
      '4. HAVING: filter groups',
      '5. SELECT: compute the output columns, including window functions',
      '6. ORDER BY: sort the result',
      '7. LIMIT: cut to the required number of rows',
    ],
    exampleLabel: 'Example',
    exampleCode: `SELECT dept, AVG(salary) AS avg_salary
FROM emp
WHERE salary > 30
GROUP BY dept
HAVING COUNT(*) >= 2
ORDER BY avg_salary DESC;`,
  },
  lessons: [
    {
      title: 'Lesson 1: Databases, tables and keys',
      summary:
        'A relational database keeps data in tables: each table describes one kind of thing (students, companies), each row is one item, and each column is one fact. A primary key uniquely identifies each row (never NULL or repeated); a foreign key points to the primary key of another table.',
      tables: [
        {
          caption: 'SQL commands fall into five families',
          headers: ['Family', 'Purpose', 'Commands'],
          rows: [
            ['DDL (definition)', 'Change the structure', 'CREATE, ALTER, DROP, TRUNCATE'],
            ['DML (manipulation)', 'Change the rows', 'INSERT, UPDATE, DELETE'],
            ['DQL (query)', 'Read the rows', 'SELECT'],
            ['DCL (control)', 'Manage permissions', 'GRANT, REVOKE'],
            ['TCL (transactions)', 'Manage units of work', 'COMMIT, ROLLBACK, SAVEPOINT'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Sample schema used across the SQL lessons',
          code: `CREATE TABLE dept (
    id   INT PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE student (
    id      INT PRIMARY KEY,
    name    TEXT NOT NULL,
    cgpa    DECIMAL(4,2),
    dept_id INT REFERENCES dept(id)
);

INSERT INTO dept VALUES (1, 'CSE'), (2, 'ECE'), (3, 'MECH');
INSERT INTO student VALUES
    (101, 'Asha',   9.1, 1),
    (102, 'Ben',    7.4, 2),
    (103, 'Chitra', 8.6, 1),
    (104, 'Dev',    6.8, NULL);`,
        },
      ],
      commonMistakes: [
        'Using a name or phone number as the primary key. Names repeat and phone numbers change',
        "Storing several values in one cell, such as 'Java, Python, SQL'. Use a separate table with one skill per row",
        'Assuming SQLite enforces foreign keys by default. It does not until you run PRAGMA foreign_keys = ON',
      ],
    },
    {
      title: 'Lesson 2: SELECT, WHERE, ORDER BY and LIMIT',
      summary:
        'SELECT chooses columns, FROM chooses the table, WHERE chooses rows, ORDER BY sorts, and LIMIT cuts the result short. DISTINCT removes duplicate rows, and AS renames a column in the output.',
      tables: [
        {
          caption: 'Common operators in WHERE',
          headers: ['Operator', 'Meaning', 'Example'],
          rows: [
            ['=, <>', 'Equal, not equal', 'dept_id <> 2'],
            ['BETWEEN', 'Inside a range, both ends included', 'cgpa BETWEEN 7 AND 9'],
            ['IN', 'Matches any value in a list', 'dept_id IN (1, 3)'],
            ['LIKE', 'Pattern match, % is any text, _ is one character', "name LIKE 'A%'"],
            ['IS NULL', 'Value is missing', 'dept_id IS NULL'],
            ['AND, OR, NOT', 'Combine conditions', 'cgpa > 8 AND dept_id = 1'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `SELECT name, cgpa
FROM student
WHERE cgpa >= 7.0
ORDER BY cgpa DESC
LIMIT 2;`,
          output: `name   | cgpa
Asha   | 9.1
Chitra | 8.6`,
        },
        {
          code: `SELECT DISTINCT dept_id AS department
FROM student
WHERE dept_id IS NOT NULL
ORDER BY department;`,
          output: `department
1
2`,
        },
      ],
      commonMistakes: [
        'Writing text in double quotes. In standard SQL, \'CSE\' is a string and "CSE" is a column or table name',
        'Forgetting that AND binds tighter than OR: a OR b AND c means a OR (b AND c). Add brackets',
        'Using LIMIT without ORDER BY and expecting the same rows each time',
        'Assuming LIMIT works everywhere. SQL Server uses TOP, and the standard form is FETCH FIRST n ROWS ONLY',
      ],
    },
    {
      title: 'Lesson 3: NULL and three-valued logic',
      summary:
        'NULL means the value is unknown or missing (different from 0 or empty string). Any normal comparison with NULL is UNKNOWN, so SQL has three truth values: TRUE, FALSE and UNKNOWN. WHERE keeps only rows where the condition is TRUE. COALESCE returns the first non-NULL value in its list.',
      codeBlocks: [
        {
          code: `SELECT name FROM student WHERE dept_id = NULL;       -- no rows, always
SELECT name FROM student WHERE dept_id IS NULL;      -- Dev
SELECT name FROM student WHERE dept_id <> 1;         -- Ben only

SELECT name FROM student
WHERE dept_id <> 1 OR dept_id IS NULL
ORDER BY name;`,
          output: `name
Ben
Dev`,
        },
        {
          label: 'COALESCE for display defaults',
          code: `SELECT name, COALESCE(dept_id, 0) AS dept FROM student ORDER BY id;`,
          output: `name   | dept
Asha   | 1
Ben    | 2
Chitra | 1
Dev    | 0`,
        },
      ],
      commonMistakes: [
        'Writing = NULL instead of IS NULL',
        'Using NOT IN with a subquery that can return NULL. A single NULL in the list makes NOT IN return no rows. Use NOT EXISTS or filter the NULLs out',
        'Forgetting that AVG(column) skips NULLs. The average of 10, 20 and NULL is 15',
      ],
    },
    {
      title: 'Lesson 4: Aggregates, GROUP BY and HAVING',
      summary:
        'The five aggregate functions are COUNT, SUM, AVG, MIN and MAX. GROUP BY sorts rows into buckets and runs the aggregate once per bucket; HAVING filters the buckets after they are formed. Three forms of COUNT: COUNT(*) counts all rows (4), COUNT(dept_id) counts non-NULLs (3), COUNT(DISTINCT dept_id) counts unique non-NULLs (2).',
      codeBlocks: [
        {
          code: `SELECT dept_id, COUNT(*) AS students, ROUND(AVG(cgpa), 2) AS avg_cgpa
FROM student
WHERE dept_id IS NOT NULL
GROUP BY dept_id
ORDER BY dept_id;`,
          output: `dept_id | students | avg_cgpa
1       | 2        | 8.85
2       | 1        | 7.4`,
        },
        {
          label: 'HAVING filters groups',
          code: `SELECT dept_id, COUNT(*) AS students
FROM student
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING COUNT(*) >= 2;`,
          output: `dept_id | students
1       | 2`,
        },
      ],
      commonMistakes: [
        'Putting an aggregate in WHERE. WHERE COUNT(*) > 1 is an error because groups do not exist yet; use HAVING',
        'Selecting a column that is neither grouped nor aggregated',
        'Filtering ordinary rows in HAVING instead of WHERE',
      ],
    },
    {
      title: 'Lesson 5: Joins',
      summary:
        'A join combines rows from two tables using a condition (usually foreign key = primary key). A LEFT JOIN plus IS NULL finds rows with no partner. A self join joins a table to itself under two aliases (e.g. pairs of students in the same department, using a.id < b.id to avoid self-pairs and duplicates).',
      tables: [
        {
          headers: ['Join', 'Keeps'],
          rows: [
            ['INNER JOIN', 'Only rows that match in both tables'],
            ['LEFT JOIN', 'All rows from the left table, NULLs where the right has no match'],
            ['RIGHT JOIN', 'All rows from the right table, NULLs where the left has no match'],
            ['FULL OUTER JOIN', 'All rows from both tables'],
            ['CROSS JOIN', 'Every left row paired with every right row'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'INNER JOIN vs LEFT JOIN',
          code: `SELECT s.name, d.name AS dept
FROM student s
INNER JOIN dept d ON d.id = s.dept_id
ORDER BY s.id;`,
          output: `name   | dept
Asha   | CSE
Ben    | ECE
Chitra | CSE`,
        },
        {
          label: 'Find departments with no students',
          code: `SELECT d.name
FROM dept d
LEFT JOIN student s ON s.dept_id = d.id
WHERE s.id IS NULL;`,
          output: `name
MECH`,
        },
        {
          label: 'Self join: pairs in the same department',
          code: `SELECT a.name AS first, b.name AS second
FROM student a
JOIN student b ON a.dept_id = b.dept_id AND a.id < b.id;`,
          output: `first | second
Asha  | Chitra`,
        },
      ],
      commonMistakes: [
        'Leaving out the join condition and producing a cross join by accident',
        "Filtering the right table of a LEFT JOIN in WHERE (e.g. WHERE d.name = 'CSE' throws away NULL rows and turns it into an inner join). Put that condition in ON",
        'Not qualifying ambiguous columns like id or name',
      ],
    },
    {
      title: 'Lesson 6: Subqueries and CTEs',
      summary:
        'A subquery is a query inside another query. A correlated subquery refers to the current row of the outer query. EXISTS checks whether at least one matching row is present. A CTE (common table expression) names a subquery using WITH so complex queries read top to bottom like steps in a recipe.',
      codeBlocks: [
        {
          label: 'Scalar subquery & correlated subquery',
          code: `SELECT name, cgpa FROM student
WHERE cgpa > (SELECT AVG(cgpa) FROM student)
ORDER BY cgpa DESC;  -- Asha 9.1, Chitra 8.6

SELECT s.name, s.dept_id FROM student s
WHERE s.cgpa = (
    SELECT MAX(x.cgpa) FROM student x WHERE x.dept_id = s.dept_id
)
ORDER BY s.dept_id;  -- Asha (1), Ben (2)`,
        },
        {
          label: 'EXISTS and CTE (WITH)',
          code: `SELECT d.name FROM dept d
WHERE EXISTS (SELECT 1 FROM student s WHERE s.dept_id = d.id)
ORDER BY d.name;  -- CSE, ECE

WITH dept_avg AS (
    SELECT dept_id, AVG(cgpa) AS avg_cgpa
    FROM student
    WHERE dept_id IS NOT NULL
    GROUP BY dept_id
)
SELECT d.name, a.avg_cgpa
FROM dept_avg a
JOIN dept d ON d.id = a.dept_id
WHERE a.avg_cgpa > 8;`,
          output: `name | avg_cgpa
CSE  | 8.85`,
        },
      ],
      commonMistakes: [
        'Using = with a subquery that can return several rows. Use IN, or make sure it returns one value',
        'Nesting four subqueries when two named CTEs would be readable',
        'Comparing floating or averaged values with = and expecting an exact match',
      ],
    },
    {
      title: 'Lesson 7: Window functions',
      summary:
        'GROUP BY collapses rows; a window function calculates across related rows while keeping every row. Shape: function() OVER (PARTITION BY ... ORDER BY ...). ROW_NUMBER gives every row a different number; RANK gives ties the same number and skips; DENSE_RANK gives ties the same number and does not skip. Other useful functions: LAG, LEAD, and SUM(...) OVER (ORDER BY ...) for running totals.',
      codeBlocks: [
        {
          code: `CREATE TABLE score (name TEXT, marks INT);
INSERT INTO score VALUES ('Ira', 95), ('Jay', 90), ('Kia', 90), ('Leo', 82);

SELECT name, marks,
    ROW_NUMBER() OVER (ORDER BY marks DESC, name) AS row_num,
    RANK()       OVER (ORDER BY marks DESC)       AS rnk,
    DENSE_RANK() OVER (ORDER BY marks DESC)       AS dense
FROM score
ORDER BY row_num;`,
          output: `name | marks | row_num | rnk | dense
Ira  | 95    | 1       | 1   | 1
Jay  | 90    | 2       | 2   | 2
Kia  | 90    | 3       | 2   | 2
Leo  | 82    | 4       | 4   | 3`,
        },
        {
          label: 'Classic Nth highest value using DENSE_RANK',
          code: `SELECT DISTINCT marks
FROM (
    SELECT marks, DENSE_RANK() OVER (ORDER BY marks DESC) AS r FROM score
) t
WHERE r = 3;`,
          output: `marks
82`,
        },
      ],
      commonMistakes: [
        'Filtering on a window function in WHERE. Window functions run after WHERE, so wrap the query in a subquery or CTE first',
        'Using RANK when the question means DENSE_RANK',
      ],
    },
    {
      title: 'Lesson 8: Changing data and designing tables',
      summary:
        'INSERT, UPDATE and DELETE modify rows. Constraints (PRIMARY KEY, NOT NULL, REFERENCES, DEFAULT, CHECK, UNIQUE) let the database reject bad data. Normalisation designs tables so each fact is stored once: 1NF (atomic cells), 2NF (1NF + non-key depends on whole primary key), 3NF (2NF + non-key columns do not depend on other non-key columns).',
      codeBlocks: [
        {
          code: `INSERT INTO student (id, name, cgpa, dept_id) VALUES (105, 'Esha', 8.0, 3);
UPDATE student SET cgpa = 8.2 WHERE id = 105;
DELETE FROM student WHERE id = 105;

CREATE TABLE application (
    id         INT PRIMARY KEY,
    student_id INT  NOT NULL REFERENCES student(id),
    company    TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'applied'
               CHECK (status IN ('applied', 'shortlisted', 'selected', 'rejected')),
    UNIQUE (student_id, company)
);`,
        },
      ],
      commonMistakes: [
        'Running UPDATE or DELETE without WHERE. It affects every row. Run the same condition as a SELECT first',
        'Confusing DELETE (removes chosen rows), TRUNCATE (removes all rows) and DROP (removes the table itself)',
      ],
    },
    {
      title: 'Lesson 9: Indexes, transactions and safe queries',
      summary:
        'An index (typically a B-tree) speeds up reads like the index at the back of a textbook, at the cost of space and slower writes. A transaction groups statements so all happen or none do, providing ACID (Atomicity, Consistency, Isolation, Durability). Always use parameterised queries to prevent SQL injection.',
      codeBlocks: [
        {
          code: `CREATE INDEX idx_student_dept ON student(dept_id);
EXPLAIN QUERY PLAN SELECT * FROM student WHERE dept_id = 1;
-- SQLite reports: SEARCH student USING INDEX idx_student_dept (dept_id=?)

BEGIN;
UPDATE account SET balance = balance - 500 WHERE id = 1;
UPDATE account SET balance = balance + 500 WHERE id = 2;
COMMIT;  -- or ROLLBACK; to undo both

# Safe parameterised query in Python:
cur.execute("SELECT * FROM student WHERE name = ?", (user_input,))`,
        },
      ],
      commonMistakes: [
        'Indexing every column',
        "Wrapping an indexed column in a function, such as WHERE LOWER(name) = 'asha', which usually stops a normal index from being used",
        'Holding a transaction open while waiting for user input, which keeps locks and blocks others',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'Primary key vs unique key?',
      a: 'A table has one primary key, which should not contain NULL. It can have many unique constraints, and those usually allow NULLs.',
    },
    {
      q: 'UNION vs UNION ALL?',
      a: 'UNION removes duplicate rows from the combined result. UNION ALL keeps them and is faster.',
    },
    {
      q: 'DELETE vs TRUNCATE?',
      a: 'DELETE can target rows with WHERE. TRUNCATE empties the whole table, usually much faster.',
    },
    {
      q: 'What is a view?',
      a: 'A saved query that can be read like a table. An ordinary view stores no data of its own.',
    },
    {
      q: 'Clustered vs non-clustered index?',
      a: "A clustered index decides how the table's rows are physically organised, so there is one. A non-clustered index is a separate structure pointing to rows, and there can be many.",
    },
    {
      q: 'What is denormalisation?',
      a: 'Deliberately duplicating data to make reads faster, accepting more work to keep copies in sync.',
    },
    {
      q: 'What is a deadlock?',
      a: 'Two transactions each hold a lock the other needs. The database detects it and aborts one.',
    },
    {
      q: 'How do you find duplicate emails in a users table?',
      a: 'SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1;',
    },
    {
      q: 'What is a stored procedure?',
      a: 'A named block of SQL logic stored in the database and called by name.',
    },
    {
      q: 'SQL vs NoSQL?',
      a: 'SQL databases use tables, a defined schema and joins. NoSQL covers document, key-value, column and graph stores, often chosen for flexible structure or particular scaling needs.',
    },
  ],
  howChallengesAreSolved: [
    'All 10 use one table: emp(id, name, dept, salary). High Earners: filter with WHERE salary > 65 and sort by name.',
    'Headcount: GROUP BY dept with COUNT(*).',
    'Total Payroll: SUM(salary) over the whole table.',
    "IT Team: WHERE dept = 'IT', ordered by id.",
    'Second Highest Salary: take the MAX of all salaries that are below the overall MAX.',
    'Above Average: compare each salary to a subquery that returns AVG(salary).',
    'Big Departments: group by department and keep groups with HAVING COUNT(*) >= 2.',
    "Salary Bands: CASE WHEN salary >= 70 THEN 'High' ELSE 'Standard' END.",
    "Department Topper: a correlated subquery finds the maximum salary within each row's own department.",
    'Salary Rank: RANK() OVER (ORDER BY salary DESC) numbers rows from the highest salary down.',
  ],
  interviewQuestions: [
    {
      q: 'WHERE vs HAVING?',
      a: 'WHERE filters rows before grouping and HAVING filters groups after it.',
    },
    {
      q: 'INNER JOIN vs LEFT JOIN?',
      a: 'Inner keeps only matching rows. Left keeps every row from the left table and fills gaps with NULL.',
    },
    {
      q: 'What is an index?',
      a: 'A structure that speeds up lookups on a column, at the cost of storage and slower writes.',
    },
  ],
};
