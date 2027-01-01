# AGENTS.md

This file guides coding agents such as Claude Code and Codex when working in this repository.

> Git tracks `CLAUDE.md` as a symbolic link to this file. Keep `AGENTS.md` as the single source of truth for repository-wide guidance.
> Edit this file. Never edit `CLAUDE.md` directly.

## Where to find the rules

This file covers cross-platform rules that are easy to overlook. Read the more specific guides only when your work involves the corresponding part of the repository.

| Scope                                                   | File                        |
| ------------------------------------------------------- | --------------------------- |
| Native styling (Uniwind, semantic colors, safe areas)   | `packages/native/AGENTS.md` |
| Web styling (UnoCSS, color scales, antd)                | `packages/web/AGENTS.md`    |
| Package layout and naming (platform-first organization) | `packages/ARCHITECTURE.md`  |

## Finding and using skills

Skills live in `.agents/skills/`, with a mirror in `.claude/skills/`.
**Use `.agents/skills/` as the authoritative list.** A separate list maintained here would quickly go out of date.

## How to approach a task

Work as an experienced software architect and engineer. Follow the sequence for the task at hand.

1. **Feature development.** Analyze the architecture first. Describe the system’s structure, responsibilities, and interactions. Start implementing only once the architecture is clear.
2. **Refactoring.** Define the desired end state first. Describe the target structure, abstractions, and boundaries, then refactor incrementally toward that design.
3. **Debugging.** Gather what you know. Separate facts from assumptions and symptoms from root causes. Understand the problem before proposing a fix.

Ask for clarification when information is missing. Take time to understand the task and explain the rationale for your approach before you start coding.

---

## React component rules

These rules define a **mandatory development workflow**.
Any violation is a **defect** and must be fixed even if the code works as intended.

## Defining components

### Always use arrow functions

```tsx
// ✅ Correct
const Portal = (props: PortalProps) => { ... };

// ❌ Function declarations are prohibited for components
function Portal(props: PortalProps) { ... }
```

### Define a separate props interface

Use an `interface`. Never declare the props type inline in the function signature. Every property must have a JSDoc comment explaining **its purpose**. Repeating the type is insufficient.

```tsx
interface PortalProps {
  /** Whether to create the container automatically if it does not exist. */
  autoCreate?: boolean;
  /** Content to render inside the portal. */
  children: ReactNode;
}
```

### Destructure props inside the function body

**Never** destructure props in the parameter list. Destructure them on the first line of the function body.

```tsx
// ✅ Correct
const Portal = (props: PortalProps) => {
  const { autoCreate = false, children, container } = props;
  ...
};

// ❌ Prohibited
const Portal = ({ autoCreate, children }: PortalProps) => { ... };
```

This keeps the component’s entry point predictable, makes debugging and refactoring easier, and prevents accidental prop shadowing.

## Hook rules

### Never use `useCallback`

`useCallback` **must never appear in component code**. The following uses are all prohibited.

- Stabilizing a function reference passed to a child component.
- Combining it with `React.memo` to prevent a child from re-rendering.
- Silencing an `exhaustive-deps` warning.
- Optimizing preemptively or defensively.

If `useCallback` seems necessary, **revisit the design**.

- If the function captures nothing from the component, move it outside the component.
- If the logic is imperative and should have no effect on rendering, use a `ref`.
- In all other cases, redraw the component boundaries so the function no longer needs to cross them.

> On the web, `packages/web/admin-vite` enables React Compiler by default. Manual memoization is redundant and can interfere with compiler optimizations.
> The same prohibition applies to Native (Expo), where the compiler is disabled. See [Core principles](#core-principles) for the rationale.

### Use `useMemo` only in two cases

1. **Deriving a value.** The calculation involves nontrivial logic and produces a **value**. Functions do not qualify.
2. **Expensive computation.** You can demonstrate that the computation is expensive. Speculative performance gains do not qualify.

All other uses are **prohibited**.

### `react-hooks/exhaustive-deps`

Keep this rule enabled by default. Disable it only when you understand the dependency model and the behavior is intentional.
The directive **must appear at the top of the file**. Inline suppressions are prohibited.

```ts
/* eslint-disable react-hooks/exhaustive-deps */
```

## Declaration order in components

Keep declarations in the following order. Do not interleave the groups.

| Order | Declaration                               | Purpose                                                                     |
| ----- | ----------------------------------------- | --------------------------------------------------------------------------- |
| 0     | Constants                                 | Pure values independent of any instance, declared **outside** the component |
| 1     | Routing, safe area, and environment hooks | Read the environment first                                                  |
| 2     | `useState`                                | Component-local state                                                       |
| 3     | `useRef`                                  | Imperative references                                                       |
| 4     | Custom hooks                              | Encapsulate business logic                                                  |
| 5     | Data fetching hooks                       | Queries and mutations                                                       |
| 6     | Derived values                            | Compute values from the state above                                         |
| 7     | Function declarations                     | Event handlers and helpers                                                  |
| 8     | `useEffect`                               | Declare effects after functions and before the return statement             |
| 9     | `return`                                  | Render JSX                                                                  |

```tsx
const CODE_LENGTH = 6;                                    // 0. Constants outside the component

const MyScreen = (props: MyScreenProps) => {
  const { title } = props;

  const router = useRouter();                             // 1. Environment
  const insets = useSafeAreaInsets();

  const [value, setValue] = useState('');                 // 2. State
  const inputRef = useRef<TextInput>(null);               // 3. Ref

  const { count, start } = useCountDownTimer(60);         // 4. Custom hooks
  const { data: profile } = useMyProfileQuery();          // 5. Data fetching hooks
  const { mutate: submit, isPending } = useSubmitMutation();

  const canSubmit = value.length > 0 && !isPending;       // 6. Derived values

  function handleSubmit() { ... }                         // 7. Function declarations

  useEffect(() => { ... }, []);                           // 8. Effects

  return ( ... );                                         // 9. JSX
};
```

> **Data flows from top to bottom.** Declare data sources first, derive values, handle events, and finally render.
> Later declarations may reference earlier ones. Earlier declarations should never depend on later ones.

### Exception for state initialized from upstream data

When the initial value of `useState` depends on data from a hook or an API call, you may place that `useState` call after its data source.

```tsx
const { data: profile } = useMyProfileQuery();
const profilePhone = profile?.phone_number ?? '';

// ✅ The initial value depends on profilePhone, so declare the state after it
const [phone, setPhone] = useState(phoneParam ?? profilePhone);
```

**Apply this exception** when the initializer references a value returned by an earlier hook or derived from it. In that case, place the state declaration after its dependency even if that takes it out of group 2.

## Helper functions

Use **function declarations** for helpers inside components. Arrow functions are prohibited here. Move reusable helpers outside the component.

```tsx
// ✅ Function declaration
function findTargetElement() { ... }

// ❌ Arrow functions are prohibited for helpers inside components
const findTargetElement = () => { ... };
```

Named function declarations make the intent clear and produce more useful stack traces.

## State vs. refs

| Use case                                                                  | Hook       |
| ------------------------------------------------------------------------- | ---------- |
| State that affects rendering                                              | `useState` |
| Mutable values for imperative operations that should not trigger a render | `useRef`   |

Keep these responsibilities strictly separate.

## `useEffect`

Use effects only for lifecycle management, synchronization with external systems, and DOM or other imperative integrations.

Make the purpose of each effect clear at a glance. Keep side effects local. **Always clean up resources created by an effect.**

## Boolean conditions

- Always use `Boolean(value)` when all you need is a truthiness check.
- Do not use `value !== undefined` or `value != null` just to obtain a boolean.
- Use explicit null or undefined checks only when you must distinguish `undefined` from `0`, an empty string, `false`, or `null`.

---

## Naming conventions

### File names

| File type               | Format                           | Examples                                    |
| ----------------------- | -------------------------------- | ------------------------------------------- |
| Components              | **PascalCase**                   | `TreeRoot.tsx`, `CheckboxGroup.tsx`         |
| Tests                   | kebab-case with a `.test` suffix | `button-group.test.tsx`                     |
| Hooks                   | kebab-case with a `use-` prefix  | `use-auth.ts`                               |
| Types                   | kebab-case                       | `types.ts`, `types.d.ts`                    |
| Constants and utilities | kebab-case                       | `service-config.ts`, `atom-with-storage.ts` |

> Component files use PascalCase and **must match the name of the component they export**. Reserve kebab-case for tests and non-component modules.

### Export names

| Export               | Format                        | Examples                           |
| -------------------- | ----------------------------- | ---------------------------------- |
| Components           | PascalCase                    | `Button`, `PasswordInput`          |
| Hooks                | camelCase with a `use` prefix | `useAuth`, `useLoginMutation`      |
| Constants            | UPPER_SNAKE_CASE              | `AUTH_URLS`, `SERVICE_CODES`       |
| Types and interfaces | PascalCase                    | `AuthTokens`, `LoginParams`        |
| Utility functions    | camelCase                     | `createAppRequest`, `getAtomValue` |

### API naming conventions

| Item            | Pattern                | Examples                          |
| --------------- | ---------------------- | --------------------------------- |
| URL constants   | `MODULE_URLS`          | `AUTH_URLS`, `MONITOR_CACHE_URLS` |
| Query keys      | `MODULE_QUERY_KEYS`    | `AUTH_QUERY_KEYS`                 |
| Mutation keys   | `MODULE_MUTATION_KEYS` | `AUTH_MUTATION_KEYS`              |
| Fetch functions | `fetchXxx`             | `fetchLogin`, `fetchCaptcha`      |
| Query hooks     | `useXxxQuery`          | `useCacheInfoQuery`               |
| Mutation hooks  | `useXxxMutation`       | `useAssignRoleMembersMutation`    |

### API types

Define API types in `packages/@core/types/src/api/*.d.ts`. Use **dot-separated namespaces** inside `declare global`.
Every field must use **camelCase** and have a comment.

```ts
declare global {
  namespace Api.Auth {
    /** Sign in with a username and password. */
    type PwdLoginParams = LoginContext & {
      /** Text entered for the image CAPTCHA. */
      code?: string;
      /** Password. */
      password: string;
      /** Username. */
      userName: string;
    };
  }
}
```

When the backend returns snake_case fields, convert them in the service layer. **Keep snake_case out of type definitions.**

### Feature module structure

```
features/<name>/
├── components/        # Components private to this feature
├── use-xxx.ts         # Keep hooks at the module root without a hooks/ directory
└── types.ts           # Create only when needed
```

Do not create a `core/` subdirectory. Keep hooks directly in the feature module root.

---

## Core principles

- **Preventing re-renders is not the goal of React.**
- Use hooks for their **semantics**. Avoid treating them as performance tricks.
- Prioritize readability over premature optimization.
- **Never use hooks to patch over architectural mistakes.**

If a hook feels indispensable, question the design first.
