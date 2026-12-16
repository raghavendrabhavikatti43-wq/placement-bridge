import { SkillLearningContent } from './types';

export const reactData: SkillLearningContent = {
  skill: 'React',
  whatItIs:
    'React is a JavaScript library for building user interfaces from reusable components. It was released by Facebook (now Meta) in 2013.',
  howItWorks: {
    summary:
      'You describe what the screen should look like for the current data. When the data changes, React re-renders the component, compares the result with the previous one and updates only the necessary parts of the DOM. Core topics:',
    keyPoints: [
      'Components: functions that return UI',
      'JSX: HTML-like syntax inside JavaScript',
      'Props: read-only input from the parent',
      'State: data the component owns, created with useState',
      'Effects: syncing with outside systems, using useEffect',
      'Keys: stable ids that let React track items in a list',
    ],
    exampleLabel: 'Example, stateful component',
    exampleCode: `import { useState } from 'react';

export default function Likes({ label }) {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {label}: {count}
    </button>
  );
}`,
  },
  lessons: [
    {
      title: 'Lesson 1: Why React exists and how to start',
      summary:
        'Plain JavaScript is imperative (tell the browser every DOM step). React is declarative: describe what the screen should look like for the current data, and React makes the DOM match. Start a project with Vite: npm create vite@latest my-app -- --template react && npm install && npm run dev. Know JS prerequisites: arrow functions, destructuring, spread (...), map/filter, modules, and async/await.',
      details: [
        'index.html contains an empty element with the id root.',
        'src/main.jsx tells React to render your app into that element.',
        'src/App.jsx is your top-level component.',
        'package.json lists dependencies and scripts.',
      ],
      codeBlocks: [
        {
          label: 'Plain JavaScript vs React',
          code: `// Plain JavaScript
let count = 0;
const btn = document.querySelector('#btn');
btn.addEventListener('click', () => {
  count++;
  btn.textContent = \`Clicked \${count} times\`;
});

// React
function Button() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,
        },
      ],
      commonMistakes: [
        'Learning React before basic JavaScript, then mistaking JavaScript errors for React errors',
        'Mixing document.querySelector updates into React components. React may overwrite those changes',
        'Starting new projects with Create React App, which is deprecated',
      ],
    },
    {
      title: 'Lesson 2: JSX and components',
      summary:
        'JSX is HTML-like syntax converted into JavaScript function calls. Components are LEGO bricks that combine into pages. Good splitting rule: if a part of the screen has a name when you describe it out loud (navbar, search box, job card), it is probably a component.',
      details: [
        'Return one root element. Use a fragment <>...</> if you don’t want an extra div.',
        'Close every tag, including <img /> and <input />.',
        'Write className for class and htmlFor for for.',
        'Put JavaScript expressions inside { }.',
        'Component names start with a capital letter (lowercase names are treated as HTML tags).',
      ],
      codeBlocks: [
        {
          code: `function Avatar() {
  return <span className="avatar">A</span>;
}

export default function ProfileCard() {
  const name = 'Asha';
  const solved = 42;
  return (
    <>
      <Avatar />
      <h2>{name}</h2>
      <p>{solved} problems solved</p>
      <p>{solved > 40 ? 'Placement ready' : 'Keep going'}</p>
    </>
  );
}`,
          output: `A
Asha
42 problems solved
Placement ready`,
        },
      ],
      commonMistakes: [
        'Writing an if statement inside { }. Only expressions are allowed there. Use a ternary, &&, or do the if above the return',
        "Defining one component inside another component's body. It becomes a new component on every render and loses its state",
        'Putting an object directly in JSX, such as {user}. React cannot render a plain object. Render {user.name}',
      ],
    },
    {
      title: 'Lesson 3: Props',
      summary:
        'Props are inputs a parent passes to a child (read-only). The special prop children holds whatever is written between a component’s opening and closing tags. Data flows one way, from parent to child; when a child needs to tell the parent something, the parent passes a callback function as a prop.',
      codeBlocks: [
        {
          code: `function JobCard({ company, role, ctc = 'Not disclosed' }) {
  return (
    <div>
      <h3>{company}</h3>
      <p>{role} - {ctc}</p>
    </div>
  );
}

export default function Jobs() {
  return (
    <>
      <JobCard company="Acme" role="SDE" ctc="8 LPA" />
      <JobCard company="Globex" role="Analyst" />
    </>
  );
}`,
          output: `Acme
SDE - 8 LPA
Globex
Analyst - Not disclosed`,
        },
        {
          label: 'children prop and callback prop',
          code: `function Panel({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>;
}

function ApplyButton({ onApply }) {
  return <button onClick={onApply}>Apply</button>;
}`,
        },
      ],
      commonMistakes: [
        'Changing a prop inside the child. Props are read-only',
        'Passing a number as count="5", which is a string. Write count={5}',
        'Writing onClick={save()}, which calls save during render. Write onClick={save}',
      ],
    },
    {
      title: 'Lesson 4: State with useState',
      summary:
        'State is a component’s memory between renders. State behaves like a snapshot during one render — use an updater function (x => x + 1) when updating multiple times from the previous state. Objects and arrays in state must be replaced, not mutated. When two components need the same data, lift state up to their closest common parent.',
      codeBlocks: [
        {
          code: `const [n, setN] = useState(0);

function addThreeRight() {
  setN(x => x + 1);
  setN(x => x + 1);
  setN(x => x + 1);  // n goes from 0 to 3
}

const [user, setUser] = useState({ name: 'Asha', city: 'Pune' });
setUser({ ...user, city: 'Chennai' });          // change a field

const [skills, setSkills] = useState(['C']);
setSkills([...skills, 'Java']);                 // add
setSkills(skills.filter(s => s !== 'C'));       // remove`,
        },
      ],
      commonMistakes: [
        'Using push or splice on state arrays',
        'Logging state right after setting it and expecting the new value',
        'Storing values you can calculate. If you have items, the count is items.length and needs no state of its own',
      ],
    },
    {
      title: 'Lesson 5: Events and forms',
      summary:
        'React events are camelCase props (onClick, onChange, onSubmit). A controlled input takes its value from state and reports every keystroke back to state, making state the single source of truth. Checkboxes use checked and e.target.checked.',
      codeBlocks: [
        {
          code: `import { useState } from 'react';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '' });
  const [message, setMessage] = useState('');

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setMessage('Name is required');
    if (!form.email.includes('@')) return setMessage('Enter a valid email');
    setMessage(\`Registered \${form.name}\`);
  }

  return (
    <form onSubmit={submit}>
      <input name="name" value={form.name} onChange={update} placeholder="Name" />
      <input name="email" value={form.email} onChange={update} placeholder="Email" />
      <button>Register</button>
      <p>{message}</p>
    </form>
  );
}`,
        },
      ],
      commonMistakes: [
        'Forgetting e.preventDefault() on submit, so the page reloads and state is lost',
        'Giving an input value without onChange, which makes it read-only',
        'Relying only on frontend validation. Anyone can bypass it, so the server must validate again',
      ],
    },
    {
      title: 'Lesson 6: Lists, keys and conditional rendering',
      summary:
        'Turn an array of data into JSX with map. Each item needs a key that is unique among siblings and stable between renders (like roll numbers).',
      tables: [
        {
          caption: 'Four common ways to render conditionally',
          headers: ['Need', 'Pattern', 'Example'],
          rows: [
            ['Replace the whole output', 'Early return', 'if (loading) return <Spinner />;'],
            ['One of two things', 'Ternary', '{ok ? <Home /> : <Login />}'],
            ['Show or show nothing', '&&', '{error && <p>{error}</p>}'],
            ['Hide the component entirely', 'Return null', 'if (!visible) return null;'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `const drives = [
  { id: 'a1', company: 'Acme', open: true },
  { id: 'b2', company: 'Globex', open: false },
];

export default function Drives() {
  if (drives.length === 0) return <p>No drives yet</p>;
  return (
    <ul>
      {drives.map(d => (
        <li key={d.id}>
          {d.company}: {d.open ? 'Open' : 'Closed'}
        </li>
      ))}
    </ul>
  );
}`,
          output: `- Acme: Open
- Globex: Closed`,
        },
      ],
      commonMistakes: [
        'Using the array index as the key in a list that can be reordered or filtered',
        'Using Math.random() as a key. On every render, React recreates every item',
        'Writing {items.length && <List />}. When length is 0, React prints 0. Write {items.length > 0 && <List />}',
      ],
    },
    {
      title: 'Lesson 7: useEffect and fetching data',
      summary:
        'Work that touches the outside world (network requests, timers, subscriptions) goes in an event handler if triggered by user action, or in useEffect if it must happen because the component is on screen. A function returned from the effect is the cleanup. Fetching data needs loading, error, and success states, and checking res.ok (fetch does not reject on 404/500).',
      tables: [
        {
          headers: ['Form', 'Runs'],
          rows: [
            ['useEffect(fn)', 'After every render'],
            ['useEffect(fn, [])', 'After the component first appears'],
            ['useEffect(fn, [id])', 'After it first appears and whenever id changes'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `import { useEffect, useState } from 'react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/users', {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(res.status);
        setUsers(await res.json());
        setStatus('done');
      } catch (e) {
        if (e.name !== 'AbortError') setStatus('error');
      }
    }
    load();
    return () => controller.abort();  // cleanup
  }, []);

  if (status === 'loading') return <p>Loading...</p>;
  if (status === 'error') return <p>Could not load users</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}`,
        },
      ],
      commonMistakes: [
        'Setting state in an effect that has no dependency array, which can cause an infinite loop',
        'Making the effect callback itself async. It must return a cleanup function or nothing, so define an async function inside it',
        'Using an effect to calculate a value from props or state. Calculate it during render',
        'Being surprised that effects run twice in development. StrictMode does this on purpose to expose missing cleanup',
      ],
    },
    {
      title: 'Lesson 8: useRef, context and custom hooks',
      summary:
        'useRef holds a value that persists between renders without causing a re-render (commonly used to reach a DOM element). Context makes a value available to all components below a provider without prop drilling. Custom hooks (named use...) let components share stateful logic. Two rules of hooks: call them only at the top level, and only from components or other hooks.',
      codeBlocks: [
        {
          label: 'useRef & Context',
          code: `import { useRef, createContext, useContext } from 'react';

export function Search() {
  const box = useRef(null);
  return (
    <>
      <input ref={box} />
      <button onClick={() => box.current.focus()}>Focus search</button>
    </>
  );
}

const UserContext = createContext(null);
function Navbar() {
  const user = useContext(UserContext);
  return <p>Signed in as {user.name}</p>;
}`,
        },
        {
          label: 'Custom hook: useToggle',
          code: `function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn(v => !v);
  return [on, toggle];
}

function Answer() {
  const [open, toggle] = useToggle();
  return (
    <>
      <button onClick={toggle}>{open ? 'Hide' : 'Show'}</button>
      {open && <p>React is a UI library.</p>}
    </>
  );
}`,
        },
      ],
      commonMistakes: [
        'Using a ref for something shown on screen. Changing a ref does not re-render',
        'Putting all app state in one context. Every component reading it re-renders when the value changes',
        'Calling a hook after an early return',
      ],
    },
    {
      title: 'Lesson 9: Routing and performance',
      summary:
        'A React app is usually a single-page application using React Router to swap content as the URL changes. Performance tools (useMemo, useCallback, React.memo, lazy + Suspense) should be used when something is measurably slow.',
      details: [
        'useMemo caches the result of an expensive calculation.',
        'useCallback keeps the same function reference between renders.',
        'memo skips re-rendering a child whose props have not changed.',
        'lazy with Suspense loads a component’s code only when it is needed.',
      ],
      codeBlocks: [
        {
          code: `import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';

function Home() { return <Link to="/skills/sql">Learn SQL</Link>; }
function Skill() {
  const { name } = useParams();
  return <h1>Learning {name}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/skills/:name" element={<Skill />} />
        <Route path="*" element={<p>Page not found</p>} />
      </Routes>
    </BrowserRouter>
  );
}

// Memoised sort (copy array first because sort mutates)
const ranked = useMemo(
  () => [...students].sort((a, b) => b.cgpa - a.cgpa),
  [students]
);`,
        },
      ],
      commonMistakes: [
        'Using <a href> for internal links, which reloads the whole app. Use <Link>',
        'Wrapping everything in useMemo before measuring anything',
        'Putting API keys in React code. Everything in the frontend bundle is visible to users',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'What is the virtual DOM?',
      a: 'An in-memory description of the UI. React compares the new description with the previous one and applies the needed changes to the real DOM.',
    },
    {
      q: 'What is reconciliation?',
      a: 'That comparison process, which uses element type and keys to decide what to keep, update, add or remove.',
    },
    {
      q: 'Controlled vs uncontrolled component?',
      a: "A controlled input's value lives in React state. An uncontrolled input keeps its value in the DOM, usually read through a ref.",
    },
    {
      q: 'useEffect vs useLayoutEffect?',
      a: 'useLayoutEffect runs after DOM changes and before the browser paints, useful for measuring layout. useEffect is the default and typically runs after paint.',
    },
    {
      q: 'What is prop drilling and how do you avoid it?',
      a: "Passing props through components that don't need them. Use composition with children, context, or a state library.",
    },
    {
      q: 'useMemo vs useCallback?',
      a: 'useMemo caches a computed value. useCallback caches a function itself.',
    },
    {
      q: 'What is an error boundary?',
      a: 'A component that catches rendering errors in its subtree and shows fallback UI. Built-in support is through class component methods.',
    },
    {
      q: 'What does StrictMode do?',
      a: 'It runs extra development-only checks, including double-invoking renders and effects, to surface bugs. It has no effect on the production build.',
    },
    {
      q: 'Client-side vs server-side rendering?',
      a: 'With client-side rendering the browser builds the page from JavaScript. With server-side rendering the server sends ready HTML, which React then hydrates to make it interactive.',
    },
    {
      q: 'Redux vs Context?',
      a: 'Context is a way to pass a value down the tree. Redux is a state management library with a store, predictable update rules and developer tools, useful when shared state is large or changes often.',
    },
  ],
  howChallengesAreSolved: [
    'Greeting: read name from props and give it a default value of Guest.',
    'Counter: hold the number in state and increase it in onClick.',
    'Show Hide Answer: a boolean in state, with {open && <p>42</p>} for conditional rendering.',
    'Skill List: return a message for an empty array, otherwise map items to <li> elements with keys.',
    'Character Counter: a controlled input stores the text in state, and the count is its length.',
    'Terms Gate: the checkbox sets a boolean, and the button gets disabled={!ok}.',
    'Search Filter: keep the query in state and compute the filtered list during render.',
    'Star Rating: map 1 to 5 into buttons, each setting the rating to its own number.',
    "Tabs: store the selected index in state and render only that tab's body.",
    'Todo List: two pieces of state (input text and items). On Add, reject blank text, append a new array and clear the input.',
  ],
  interviewQuestions: [
    {
      q: 'Props vs state?',
      a: 'Props come from the parent and are read-only. State belongs to the component and changes through its setter.',
    },
    {
      q: 'Why are keys needed?',
      a: 'They tell React which list item is which between renders.',
    },
    {
      q: 'Why not mutate state directly?',
      a: 'React detects changes through new values, so a mutated object may not trigger a re-render.',
    },
  ],
};
