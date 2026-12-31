---
name: skyroc-web-ui
description: >
  Build and edit React interfaces with Skyroc Web UI (@skyroc/web-ui), from npm or copied with the shadcn CLI from
  https://ui-play.skyroc.me/r. Use when code imports @skyroc/web-ui or @skyroc/tailwind-plugin, when components.json or
  an install command points to ui-play.skyroc.me, or when the user asks for Skyroc components, forms, dialogs, pages,
  chat screens, theming, or a move from shadcn/ui to Skyroc.
---

# Skyroc Web UI

React 19 and Tailwind CSS 4 components built on Radix UI. The names look like shadcn/ui, but **the API is different**. Look a component up before you write it.

## 1. Find out how the project uses it

1. The component's source is in the project, for example `components/button/ButtonUI.tsx` → **source install**. Import the local copy, treat its source as the reference, and do not rely on `ConfigProvider`.
2. Otherwise, `@skyroc/web-ui` is in `package.json` → **package install**. Import from `@skyroc/web-ui`.
3. Both → follow the imports of nearby files. Do not mix two copies of the same component.
4. Neither → read [install.md](references/install.md), and ask which one the user wants if it is not clear.

## 2. Look up the component

Use the first source that is available:

1. **Local files**, which match the installed version: the copied source, or in `node_modules/@skyroc/web-ui` the guide `src/components/<name>/README.md` and the types `dist/components/<name>/types.d.ts`. Older versions have no guide.
2. **MCP or CLI**, if the project already has `@skyroc/cli`:

   ```bash
   skyroc search "confirm delete" --lib web-ui --format json
   skyroc info alert-dialog --lib web-ui --install package --format json
   skyroc demo alert-dialog --lib web-ui
   ```

   Other commands: `list`, `styling`, `tokens`, `design`, `guide`, `install`, `lint`, `doctor`. If `skyroc` is not found, go on to the next step instead of installing it.

3. **Website**: `https://web-ui-docs.skyroc.me/components/<name>.mdx`. All pages are listed in `https://web-ui-docs.skyroc.me/llms.txt`.

If a page and the local types disagree, trust the types.

## 3. Write, then check

Choose the component → read its API → write → run the project's type checker and linter. For a whole page, also read [patterns.md](references/patterns.md) and `node_modules/@skyroc/web-ui/DESIGN.md`, or `https://web-ui-docs.skyroc.me/design.md`.

## Rules

### Use the complete component

Most components render their whole structure from props. Compose the parts only when that cannot express the layout.

```tsx
// Correct
<Dialog
  description="Update your name."
  okText="Save"
  title="Edit profile"
  trigger={<Button>Edit</Button>}
  onOk={save}
>
  <Input aria-label="Name" />
</Dialog>
```

```tsx
// Incorrect: shadcn/ui structure. Here Dialog renders its own content and footer.
<Dialog>
  <DialogTrigger>Edit</DialogTrigger>
  <DialogContent>...</DialogContent>
</Dialog>
```

The root of the parts is `DialogRoot`, not `Dialog`.

### Options are objects in `items`

```tsx
// Correct
<Segment
  defaultValue="list"
  items={[
    { label: 'List', value: 'list' },
    { label: 'Board', value: 'board' }
  ]}
/>
```

```tsx
// Incorrect
<Segment items={['List', 'Board']} />
```

`Select`, `Tabs`, `RadioGroup`, `CheckboxGroup`, `DropdownMenu`, `Accordion` and `List` also take `items`, each with its own item type.

### `variant` is the look, `color` is the meaning

```tsx
// Correct
<Button
  color="destructive"
  variant="outline"
>
  Delete
</Button>
```

```tsx
// Incorrect
<Button variant="destructive">Delete</Button>
```

### Icons go in `leading` and `trailing`

```tsx
// Correct
<>
  <Button leading={<Plus className="size-4" />}>Create</Button>
  <Button asChild>
    <a href="/docs">
      <BookOpen className="size-4" />
      Docs
    </a>
  </Button>
</>
```

```tsx
// Incorrect: with asChild, leading, trailing and the loading icon are not rendered
<Button
  asChild
  leading={<BookOpen />}
>
  <a href="/docs">Docs</a>
</Button>
```

### Icon-only buttons are `ButtonIcon`

```tsx
// Correct
<ButtonIcon aria-label="Close">
  <X />
</ButtonIcon>
```

```tsx
// Incorrect
<Button size="icon">
  <X />
</Button>
```

### Put the control inside `FormField`

```tsx
// Correct
<Form
  initialValues={{ email: '', news: false }}
  onFinish={save}
>
  <FormField
    label="Email"
    name="email"
    rules={[{ message: 'Enter your email', required: true }]}
  >
    <Input />
  </FormField>
  <FormField
    label="Newsletter"
    name="news"
    trigger="onCheckedChange"
    valuePropName="checked"
  >
    <Switch aria-label="Newsletter" />
  </FormField>
  <Button type="submit">Save</Button>
</Form>
```

```tsx
// Incorrect: `component` replaces the binding, so the value is never read or stored
<FormField
  component={Input}
  label="Email"
  name="email"
/>
```

Read [forms.md](references/forms.md) before writing a form.

### Keep a dialog open while saving

`onOk` closes the dialog. For a request, prevent that and control `open`.

```tsx
// Correct
<Dialog
  okButtonProps={{ loading }}
  open={open}
  title="Edit profile"
  onOk={event => {
    event.preventDefault();
    save();
  }}
  onOpenChange={setOpen}
/>
```

```tsx
// Incorrect: the dialog closes before the request finishes, and stays closed if it fails
<Dialog
  title="Edit profile"
  onOk={() => save()}
/>
```

### Use semantic colors

```tsx
// Correct
<p className="bg-card text-muted-foreground">Updated today</p>
```

```tsx
// Incorrect
<p className="bg-white text-gray-500 dark:bg-gray-900">Updated today</p>
```

## When to read more

| Task                                               | Read                                                      |
| -------------------------------------------------- | --------------------------------------------------------- |
| Install, set up Tailwind, add one component        | [install.md](references/install.md)                       |
| Unsure which component fits                        | [component-choice.md](references/component-choice.md)     |
| Class names, slots, theme, dark mode, defaults     | [styling.md](references/styling.md)                       |
| Any form                                           | [forms.md](references/forms.md)                           |
| Lists, edit dialogs, confirmations, settings, chat | [patterns.md](references/patterns.md)                     |
| Moving from shadcn/ui, or used to its API          | [shadcn-differences.md](references/shadcn-differences.md) |
