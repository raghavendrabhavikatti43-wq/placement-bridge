import { SkillLearningContent } from './types';

export const dataStructuresData: SkillLearningContent = {
  skill: 'Data Structures',
  whatItIs:
    'A data structure is a way of organising data so that the operations you need most are cheap. Choosing the right one often solves half the problem.',
  howItWorks: {
    summary: 'Different structures trade memory, ordering, and speed on different operations.',
    table: {
      headers: ['Structure', 'Idea', 'Strength', 'Typical cost', 'Real use'],
      rows: [
        ['Array', 'Contiguous slots', 'Access by index', 'O(1) access', 'Marks list'],
        ['Linked list', 'Nodes with pointers', 'Cheap insert at head', 'O(1) insert, O(n) search', 'Playlist'],
        ['Stack', 'Last in, first out', 'Matching and undo', 'O(1) push/pop', 'Browser back'],
        ['Queue', 'First in, first out', 'Fair ordering', 'O(1) add/remove', 'Ticket counter'],
        ['Hash map', 'Key to value', 'Fast lookup', 'O(1) average', 'Login lookup'],
        ['Heap', 'Partially ordered tree', 'Min or max quickly', 'O(log n) insert', 'Leaderboard'],
        ['Tree', 'Parent and children', 'Hierarchies', 'Depends on height', 'File system'],
        ['Trie', 'Tree of characters', 'Prefix search', 'O(word length)', 'Autocomplete'],
        ['Union-find', 'Groups with a leader', 'Merging groups', 'Near O(1)', 'Friend circles'],
      ],
    },
    keyPoints: [],
    exampleLabel: 'Example, a stack checking brackets',
    exampleCode: `def balanced(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack`,
  },
  lessons: [
    {
      title: 'Lesson 1: Arrays and strings',
      summary:
        'An array stores items in neighbouring memory slots, so the computer can jump straight to any index. It is like a row of numbered lockers: to open locker 57 you don’t open the first 56. Reading or changing an item by index is O(1); inserting or deleting in the middle is O(n). A Python list is a dynamic array whose append is amortised O(1). A prefix sum precomputes running totals once so any range sum takes O(1).',
      details: [
        'A string behaves like an array of characters. In Python and Java strings are immutable, so every change creates a new string. Collect pieces in a list or StringBuilder and join them once.',
      ],
      codeBlocks: [
        {
          label: 'Dynamic array operations',
          code: `marks = [72, 88, 65]
marks.append(91)        # [72, 88, 65, 91]      O(1) amortised
marks.insert(1, 80)     # [72, 80, 88, 65, 91]  O(n)
print(marks[3])         # 65                    O(1)`,
        },
        {
          label: 'Prefix sum array for O(1) range sums',
          code: `def build(a):
    p = [0]
    for x in a:
        p.append(p[-1] + x)
    return p

p = build([5, 2, 7, 1, 4])
print(p)             # [0, 5, 7, 14, 15, 19]
print(p[4] - p[1])   # 10 (2 + 7 + 1)`,
        },
      ],
      commonMistakes: [
        'Accessing index n in an array of length n. The last index is n - 1',
        'Removing items from a list while looping over it',
        'Building a long string with += inside a loop',
      ],
    },
    {
      title: 'Lesson 2: Linked lists',
      summary:
        'A linked list is a chain of nodes. Each node holds a value and a reference to the next node — think of a treasure hunt where every clue tells you where the next clue is. The slow and fast pointer technique answers many interview questions: when the fast pointer reaches the end, the slow one is at the middle.',
      tables: [
        {
          headers: ['Type', 'Each node points to', 'Example use'],
          rows: [
            ['Singly linked', 'Next node', 'Simple queues'],
            ['Doubly linked', 'Next and previous', 'Browser history, LRU cache'],
            ['Circular', 'Last node points to first', 'Round-robin scheduling'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Singly linked list with push_front, delete and show',
          code: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, self.head)

    def delete(self, value):
        prev, cur = None, self.head
        while cur:
            if cur.value == value:
                if prev:
                    prev.next = cur.next
                else:
                    self.head = cur.next
                return True
            prev, cur = cur, cur.next
        return False

    def show(self):
        out, cur = [], self.head
        while cur:
            out.append(str(cur.value))
            cur = cur.next
        return ' -> '.join(out)

ll = LinkedList()
for x in [30, 20, 10]:
    ll.push_front(x)
print(ll.show())  # 10 -> 20 -> 30
ll.delete(20)
print(ll.show())  # 10 -> 30`,
        },
        {
          label: 'Find middle node with slow & fast pointers',
          code: `def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow.value if slow else None`,
        },
      ],
      commonMistakes: [
        'Overwriting next before saving it, which loses the rest of the list',
        'Forgetting the special case where the head itself is deleted',
        'Not checking for an empty list',
      ],
    },
    {
      title: 'Lesson 3: Stacks',
      summary:
        'A stack allows adding and removing only at the top, so the last item in is the first out (like a pile of plates). Undo in an editor, the back button and the function call stack are all stacks. Push, pop and peek are each O(1). A monotonic stack keeps items in increasing or decreasing order and solves next-greater-element questions in O(n).',
      codeBlocks: [
        {
          label: 'Stack basics',
          code: `stack = []
stack.append('home')
stack.append('courses')
stack.append('python')
print(stack[-1])     # python (peek)
print(stack.pop())   # python (pop)
print(stack)         # ['home', 'courses']`,
        },
        {
          label: 'Monotonic stack: next greater element in O(n)',
          code: `def next_greater(a):
    result = [-1] * len(a)
    waiting = []  # indexes still looking for a bigger value
    for i, x in enumerate(a):
        while waiting and a[waiting[-1]] < x:
            result[waiting.pop()] = x
        waiting.append(i)
    return result

print(next_greater([4, 2, 6, 3, 8]))  # [6, 6, 8, 8, -1]`,
          note: 'Each index is pushed once and popped at most once, which is why the nested loop is still linear.',
        },
      ],
      commonMistakes: [
        'Popping from an empty stack',
        'Forgetting to check that the stack is empty at the end of a bracket-matching problem',
      ],
    },
    {
      title: 'Lesson 4: Queues and deques',
      summary:
        'A queue serves items in arrival order: first in, first out, like the line at a canteen. It is used for print jobs, request handling and BFS. A deque (double-ended queue) allows O(1) adding and removing at both ends. A classic interview task is building a queue from two stacks.',
      codeBlocks: [
        {
          label: 'Using collections.deque',
          code: `from collections import deque

q = deque()
q.append('Asha')
q.append('Ben')
q.append('Chitra')
print(q.popleft())  # Asha
print(list(q))      # ['Ben', 'Chitra']`,
        },
        {
          label: 'Queue built from two stacks',
          code: `class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def enqueue(self, x):
        self.inbox.append(x)

    def dequeue(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        if not self.outbox:
            raise IndexError('queue is empty')
        return self.outbox.pop()

q = TwoStackQueue()
q.enqueue(1); q.enqueue(2); q.enqueue(3)
print(q.dequeue(), q.dequeue(), q.dequeue())  # 1 2 3`,
        },
      ],
      commonMistakes: [
        'Using list.pop(0) as a queue in Python, which is O(n)',
        'Refilling the output stack while it still has items, which breaks the order',
      ],
    },
    {
      title: 'Lesson 5: Hash maps and sets',
      summary:
        'A hash map stores key-value pairs. A hash function converts the key into a number that selects a bucket, so lookup doesn’t need to scan the data — like a library where the book code tells you the shelf. Lookup, insert and delete are O(1) on average and O(n) in the worst case. A set is the same idea with keys only.',
      details: [
        'Two ways to handle collisions:',
        'Chaining: each bucket holds a small list of entries',
        'Open addressing: if the bucket is taken, probe for another free slot',
      ],
      codeBlocks: [
        {
          label: 'First repeated word & grouping anagrams by sorted key',
          code: `def first_repeated(words):
    seen = set()
    for w in words:
        if w in seen:
            return w
        seen.add(w)
    return None

print(first_repeated(['sql', 'java', 'c', 'java', 'sql']))  # java

def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    return list(groups.values())

print(group_anagrams(['eat', 'tea', 'tan', 'ate', 'nat']))
# [['eat', 'tea', 'ate'], ['tan', 'nat']]`,
        },
      ],
      commonMistakes: [
        'Using a mutable value such as a list as a dictionary key',
        'Reading a missing key without get or a check',
        'Relying on the order of a set',
      ],
    },
    {
      title: 'Lesson 6: Trees and binary search trees',
      summary:
        'A tree stores data in a hierarchy (like folders on your laptop). The top node is the root, nodes below are children, and nodes without children are leaves. A binary tree gives each node at most two children; a binary search tree (BST) adds the rule that smaller values go left and larger values go right. Operations on a BST cost O(h), where h is the height (around log n when balanced, or n when skewed — which is why AVL and red-black trees exist).',
      tables: [
        {
          caption: 'Four traversals for the tree built below',
          headers: ['Traversal', 'Order', 'Result'],
          rows: [
            ['Preorder', 'Node, left, right', '50, 30, 20, 40, 70, 60'],
            ['Inorder', 'Left, node, right', '20, 30, 40, 50, 60, 70'],
            ['Postorder', 'Left, right, node', '20, 40, 30, 60, 70, 50'],
            ['Level order', 'Level by level', '50, 30, 70, 20, 40, 60'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `class TreeNode:
    def __init__(self, value):
        self.value = value
        self.left = self.right = None

def insert(root, value):
    if root is None:
        return TreeNode(value)
    if value < root.value:
        root.left = insert(root.left, value)
    else:
        root.right = insert(root.right, value)
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.value] + inorder(root.right)

def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))

root = None
for v in [50, 30, 70, 20, 40, 60]:
    root = insert(root, v)

print(inorder(root))  # [20, 30, 40, 50, 60, 70]
print(height(root))   # 3`,
        },
      ],
      commonMistakes: [
        'Validating a BST by comparing each node only with its direct children. Every node must respect the range set by all its ancestors',
        'Assuming BST operations are always O(log n)',
      ],
    },
    {
      title: 'Lesson 7: Heaps and priority queues',
      summary:
        'A heap is a complete binary tree in which every parent is smaller than or equal to its children (min-heap) or larger than or equal to them (max-heap). The best item is always at the root — like a hospital emergency room where the most serious patient is seen next. Stored in an array: for index i, children are at 2i + 1 and 2i + 2, and parent is at (i - 1) // 2. Peek is O(1); push and pop are O(log n).',
      codeBlocks: [
        {
          label: 'Min-heap basics with heapq',
          code: `import heapq

h = []
for x in [42, 7, 19, 3, 25]:
    heapq.heappush(h, x)
print(h[0])               # 3
print(heapq.heappop(h))   # 3
print(heapq.heappop(h))   # 7`,
        },
        {
          label: 'Keep the k largest values from a stream in O(n log k)',
          code: `def k_largest(stream, k):
    h = []
    for x in stream:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)
    return sorted(h, reverse=True)

print(k_largest([12, 5, 87, 33, 9, 61], 3))  # [87, 61, 33]`,
        },
      ],
      commonMistakes: [
        'Assuming the heap array is fully sorted. Only the root is guaranteed',
        "Forgetting that Python's heapq functions implement a min-heap by default. Negating the values is a common way to get a max-heap",
      ],
    },
    {
      title: 'Lesson 8: Tries',
      summary:
        'A trie stores words character by character, so words with the same beginning share a path. It is what makes search suggestions appear while you type. Inserting or searching a word of length L takes O(L), no matter how many words are stored.',
      codeBlocks: [
        {
          code: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for c in word:
            node = node.setdefault(c, {})
        node['$'] = True  # marks the end of a word

    def suggest(self, prefix):
        node = self.root
        for c in prefix:
            if c not in node:
                return []
            node = node[c]
        out = []
        def walk(n, path):
            for key, child in n.items():
                if key == '$':
                    out.append(path)
                else:
                    walk(child, path + key)
        walk(node, prefix)
        return sorted(out)

t = Trie()
for w in ['java', 'javascript', 'jam', 'python']:
    t.insert(w)
print(t.suggest('ja'))  # ['jam', 'java', 'javascript']
print(t.suggest('x'))   # []`,
        },
      ],
      commonMistakes: [
        'Leaving out the end-of-word marker, so jav looks like a stored word',
        'Using a trie when only exact lookup is needed. A hash set is simpler',
      ],
    },
    {
      title: 'Lesson 9: Graphs and union-find',
      summary:
        'A graph holds nodes and the connections between them. It can be directed (Instagram follows) or undirected (Facebook friends), and weighted (road distances) or unweighted. Union-find (disjoint set union) answers "are these two items in the same group?" and joins two leaders. With path compression and union by size, both find and union are close to O(1).',
      tables: [
        {
          headers: ['Representation', 'Space', 'Check one edge', 'Best for'],
          rows: [
            ['Adjacency list', 'O(V + E)', 'O(degree)', 'Sparse graphs, most problems'],
            ['Adjacency matrix', 'O(V²)', 'O(1)', 'Small or dense graphs'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'Build an undirected adjacency list',
          code: `def build_graph(n, edges):
    g = {i: [] for i in range(n)}
    for a, b in edges:
        g[a].append(b)
        g[b].append(a)
    return g

print(build_graph(4, [(0, 1), (0, 2), (2, 3)]))
# {0: [1, 2], 1: [0], 2: [0, 3], 3: [2]}`,
        },
        {
          label: 'Disjoint Set Union (DSU) with path compression and union by size',
          code: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

d = DSU(5)
d.union(0, 1)
d.union(3, 4)
print(d.find(0) == d.find(1))  # True
print(d.find(1) == d.find(4))  # False`,
        },
      ],
      commonMistakes: [
        'Adding an undirected edge in only one direction',
        'Comparing parent[a] with parent[b] instead of comparing find(a) with find(b)',
      ],
    },
    {
      title: 'Lesson 10: Choosing the right structure',
      summary:
        'Start from the operation the problem performs most often, then pick the structure that makes that operation cheap. Structures are often combined: an LRU (least recently used) cache pairs a hash map with a doubly linked list for fast lookup and fast reordering (OrderedDict in Python).',
      tables: [
        {
          headers: ['If the problem says', 'Think of'],
          rows: [
            ['Have I seen this before?', 'Hash set'],
            ['How many times does each appear?', 'Hash map'],
            ['Most recent first, matching pairs, undo', 'Stack'],
            ['Process in arrival order', 'Queue'],
            ['Smallest, largest or top k', 'Heap'],
            ['Words starting with', 'Trie'],
            ['Are these connected?', 'Union-find or BFS'],
            ['Sorted data with inserts', 'Balanced BST'],
            ['Range sums on fixed data', 'Prefix sum array'],
          ],
        },
      ],
      codeBlocks: [
        {
          label: 'LRU Cache using OrderedDict',
          code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)

c = LRUCache(2)
c.put('a', 1)
c.put('b', 2)
c.get('a')
c.put('c', 3)       # evicts b
print(list(c.data)) # ['a', 'c']`,
        },
      ],
      commonMistakes: [
        'Choosing a structure because it sounds advanced',
        'Ignoring memory: an adjacency matrix for 100,000 nodes needs 10 billion cells',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'How do you reverse a linked list?',
      a: 'Walk the list with three references (previous, current, next) and point each node back to the previous one. O(n) time, O(1) space.',
    },
    {
      q: 'How would you design a stack that returns its minimum in O(1)?',
      a: 'Keep a second stack that stores the minimum so far at each level.',
    },
    {
      q: 'What is a load factor?',
      a: 'The number of stored items divided by the number of buckets. When it gets too high, the hash table resizes and rehashes.',
    },
    {
      q: 'BFS and DFS use which structures?',
      a: 'BFS uses a queue. DFS uses a stack, either explicit or through recursion.',
    },
    {
      q: 'What does inorder traversal of a BST give?',
      a: 'The values in sorted order.',
    },
    {
      q: 'How long does building a heap from n items take?',
      a: 'O(n) with bottom-up heapify, compared with O(n log n) for n separate pushes.',
    },
    {
      q: 'What is a complete binary tree?',
      a: 'A tree where every level is full except possibly the last, which is filled from left to right.',
    },
    {
      q: 'How do you find the middle of a linked list in one pass?',
      a: 'Move a slow pointer one step and a fast pointer two steps. When the fast one ends, the slow one is in the middle.',
    },
    {
      q: 'When is an array better than a linked list even with insertions?',
      a: 'When the data is small or mostly appended, because contiguous memory is much friendlier to the CPU cache.',
    },
    {
      q: 'How do you find the lowest common ancestor in a BST?',
      a: 'Start at the root. Go left if both values are smaller, right if both are larger. The first node where they split is the answer.',
    },
  ],
  howChallengesAreSolved: [
    'HTML Tag Balancer: push opening tags on a stack. Each closing tag must match the top.',
    'Ticket Queue: add joins the back of a deque and serve removes from the front.',
    'Most Ordered Dish: count with a hash map, pick the highest count, break ties alphabetically.',
    'Temperature Alert: monotonic stack of days still waiting. A warmer day pops them and records the gap.',
    'Top K Scores: a heap returns the k largest without fully sorting everything.',
    'Reverse Train Coaches: walk the linked list and point each node back to the previous one.',
    'Family Tree Height: follow parent links to the root recursively and take the deepest count.',
    'Friend Circles: start with n groups. Each friendship joining two different groups reduces the count by 1.',
    'Autocomplete Counter: build a trie where each node stores how many words pass through it, then walk the prefix.',
    'Common Students: convert both lists to sets and take the intersection.',
  ],
  interviewQuestions: [
    {
      q: 'Array or linked list?',
      a: 'Array for fast index access, linked list for frequent insertion at known positions.',
    },
    {
      q: 'What is a hash collision?',
      a: 'Two keys landing in the same bucket. It is handled by chaining or open addressing.',
    },
    {
      q: 'How do you detect a cycle in a linked list?',
      a: 'Move one pointer by 1 and another by 2. If they meet, there is a cycle.',
    },
  ],
};
