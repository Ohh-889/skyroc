# Command

English | [简体中文](./README_zh.md)

A searchable list of commands, filtered as the user types. Use it for command palettes, quick navigation and in-page search. Built on [cmdk](https://github.com/pacocoursey/cmdk) and styled with `tailwind-variants`.

There are three ways to use it:

- **`Command`**: pass the commands as `items`. Suits most cases.
- **`CommandDialog`**: a dialog that holds a `Command`, for a global command palette.
- **`CommandRoot` / `CommandInput` / `CommandList` / `CommandItem` and others**: compose the parts yourself when you need full control over the structure.

To pick a value in a form, use [`Combobox`](../combobox) or [`Select`](../select).

## Usage

```tsx
import type { CommandOptionData } from '@skyroc/web-ui';
import { Command } from '@skyroc/web-ui';
import { Calendar, Settings, User } from 'lucide-react';

const items: CommandOptionData[] = [
  {
    label: 'Suggestions',
    children: [{ label: 'Calendar', leading: <Calendar />, value: 'calendar' }]
  },
  { type: 'separator' },
  {
    label: 'Settings',
    children: [
      { label: 'Profile', leading: <User />, shortcut: ['command', 'p'], value: 'profile' },
      { label: 'Settings', leading: <Settings />, shortcut: ['command', 's'], value: 'settings' }
    ]
  }
];

const Demo = () => (
  <Command
    className="rounded-lg border shadow-md"
    inputProps={{ placeholder: 'Type a command or search...' }}
    items={items}
    label="Command menu"
  />
);
```

### Item types

| Type      | Identified by                      | Description          |
| --------- | ---------------------------------- | -------------------- |
| Item      | Default, or `type: 'item'`         | A command            |
| Group     | Has `children`, or `type: 'group'` | A labelled group     |
| Separator | `type: 'separator'`                | A line between items |

### Running a command

`onSelect` is called when an item is clicked, or when `Enter` is pressed while it is highlighted. It receives the item's `value`.

```tsx
<Command
  items={[
    { label: 'New file', value: 'new-file', onSelect: () => createFile() },
    { disabled: true, label: 'Delete file', value: 'delete-file' }
  ]}
/>
```

### Search

Search matches an item's `value` and `keywords`. When `value` is set, `label` is not searched, so add the visible text to `keywords` if it differs from `value`.

```tsx
<Command
  empty="No command found."
  items={[{ keywords: ['Preferences', 'options'], label: 'Preferences', value: 'open-settings' }]}
/>
```

Use `filter` to replace the matching function. To search on a server, turn off the built-in filtering and update `items` yourself:

```tsx
const [search, setSearch] = useState('');

<Command
  inputProps={{ value: search, onValueChange: setSearch }}
  items={results}
  shouldFilter={false}
/>;
```

### Shortcuts

`shortcut` only displays the keys; listen for the key press yourself. Pass a combination as an array, with key names in lowercase. `meta`, `ctrl` and `alt` are shown according to the user's system, while `command` is always `⌘`.

```tsx
<Command items={[{ label: 'Save', shortcut: ['meta', 's'], value: 'save' }]} />
```

### Command palette

Place a `Command` in `CommandDialog`. `title` and `description` are read by screen readers but not shown; add `not-sr-only` to `classNames.header` to show them. Selecting an item does not close the dialog, so close it in `onSelect`.

```tsx
const Demo = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(prev => !prev);
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <CommandDialog
      description="Search for a command to run"
      open={open}
      title="Command palette"
      onOpenChange={setOpen}
    >
      <Command
        inputProps={{ placeholder: 'Type a command or search...' }}
        items={[{ label: 'Profile', value: 'profile', onSelect: () => setOpen(false) }]}
      />
    </CommandDialog>
  );
};
```

### Sizes

`size` sets the height of the search box, the maximum height of the list, the text size and the spacing.

| Size  | Search box | List max height | Text |
| ----- | ---------- | --------------- | ---- |
| `xs`  | 24px       | 280px           | 10px |
| `sm`  | 28px       | 300px           | 12px |
| `md`  | 32px       | 320px           | 14px |
| `lg`  | 36px       | 360px           | 16px |
| `xl`  | 40px       | 400px           | 18px |
| `2xl` | 48px       | 460px           | 20px |

### Composing the parts

Compose the parts to add content that `items` does not cover, such as a loading state. Set `size` on each part.

```tsx
<CommandRoot label="Command menu">
  <CommandInput placeholder="Search..." />

  <CommandList>
    {loading ? <CommandLoading>Loading...</CommandLoading> : null}
    <CommandEmpty>No results.</CommandEmpty>

    <CommandGroup heading="Files">
      <CommandItem
        shortcut={['meta', 'n']}
        value="new-file"
        onSelect={createFile}
      >
        New file
      </CommandItem>
    </CommandGroup>
  </CommandList>
</CommandRoot>
```

## API

### Command

Accepts all cmdk `Command` props. Common ones are listed below.

| Prop            | Type                                            | Default         | Description                                          |
| --------------- | ----------------------------------------------- | --------------- | ---------------------------------------------------- |
| `items`         | `CommandOptionData[]`                           | -               | Commands, groups and separators (required)           |
| `inputProps`    | `CommandInputProps`                             | -               | Props for the search box, such as `placeholder`      |
| `empty`         | `ReactNode`                                     | `'No results.'` | Content shown when nothing matches                   |
| `label`         | `string`                                        | -               | Accessible name; not shown visually                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | Size of the search box, list and items               |
| `value`         | `string`                                        | -               | Value of the highlighted item (controlled)           |
| `defaultValue`  | `string`                                        | -               | Value of the initially highlighted item              |
| `onValueChange` | `(value: string) => void`                       | -               | Called when the highlighted item changes             |
| `shouldFilter`  | `boolean`                                       | `true`          | Whether to filter and sort items automatically       |
| `filter`        | `(value, search, keywords?) => number`          | -               | Custom match score from 0 (hidden) to 1 (best match) |
| `loop`          | `boolean`                                       | `false`         | Whether the arrow keys wrap around at the ends       |
| `className`     | `ClassValue`                                    | -               | Root class; replaces `classNames.root`               |
| `classNames`    | `CommandClassNames`                             | -               | Class for each slot                                  |

### Item fields

| Field       | Type                      | Description                                         |
| ----------- | ------------------------- | --------------------------------------------------- |
| `label`     | `ReactNode`               | Item content                                        |
| `value`     | `string`                  | Unique value; taken from the item's text if not set |
| `onSelect`  | `(value: string) => void` | Called when the item is selected                    |
| `disabled`  | `boolean`                 | Prevent the item from being selected                |
| `keywords`  | `string[]`                | Extra words to match when searching                 |
| `leading`   | `ReactNode`               | Icon or element shown before the content            |
| `trailing`  | `ReactNode`               | Element shown after the content                     |
| `shortcut`  | `string \| string[]`      | Keys shown at the end of the item                   |
| `className` | `ClassValue`              | Item class; replaces `classNames.item`              |

### CommandDialog

Other props are passed to `DialogContent`.

| Prop           | Type                                                                                                | Default | Description                                  |
| -------------- | --------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------- |
| `children`     | `ReactNode`                                                                                         | -       | Dialog content, usually a `Command`          |
| `open`         | `boolean`                                                                                           | -       | Whether it is open (controlled)              |
| `defaultOpen`  | `boolean`                                                                                           | `false` | Whether it is initially open (uncontrolled)  |
| `onOpenChange` | `(open: boolean) => void`                                                                           | -       | Called when it opens or closes               |
| `title`        | `ReactNode`                                                                                         | -       | Dialog title                                 |
| `description`  | `ReactNode`                                                                                         | -       | Dialog description                           |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                     | `'md'`  | Dialog width and padding                     |
| `className`    | `ClassValue`                                                                                        | -       | Content class; replaces `classNames.content` |
| `classNames`   | `Pick<DialogClassNames, 'close' \| 'content' \| 'description' \| 'header' \| 'overlay' \| 'title'>` | -       | Class for each dialog slot                   |

### Parts

All parts except `CommandLoading` accept `size` and `className`.

| Part               | Main props                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `CommandRoot`      | `label`, `value`, `onValueChange`, `shouldFilter`, `filter`, `loop`                          |
| `CommandInput`     | `value`, `onValueChange`, `placeholder`, `leading`, `trailing`, `classNames`                 |
| `CommandList`      | `children`                                                                                   |
| `CommandEmpty`     | `children`                                                                                   |
| `CommandGroup`     | `heading`, `classNames`                                                                      |
| `CommandItem`      | `value`, `onSelect`, `disabled`, `keywords`, `leading`, `trailing`, `shortcut`, `classNames` |
| `CommandSeparator` | `alwaysRender`                                                                               |
| `CommandShortcut`  | `value`, `children`                                                                          |
| `CommandLoading`   | `progress`, `label`; exported from cmdk without styles                                       |

### classNames slots

| Slot           | Element                     |
| -------------- | --------------------------- |
| `root`         | Outermost container         |
| `inputWrapper` | Container of the search box |
| `inputIcon`    | Default search icon         |
| `input`        | Search box                  |
| `list`         | Scrollable list             |
| `empty`        | Content shown with no match |
| `group`        | Group container             |
| `groupLabel`   | Group heading               |
| `item`         | Item                        |
| `itemIcon`     | Icon in `leading`           |
| `shortcut`     | Shortcut of an item         |
| `separator`    | Separator                   |

## Accessibility

- Set `label` to name the search box.
- Focus stays in the search box. Use the arrow keys to move between items, `Home` and `End` to jump to the first and last, and `Enter` to select.
- `Ctrl` with `N` / `J` or `P` / `K` also moves down or up. Set `vimBindings={false}` to turn this off.

## Notes

- `value` and `onValueChange` on `Command` refer to the highlighted item. To control the search text, use `inputProps`.
- Item values must be unique.
- Separators are hidden while searching. Set `alwaysRender` to keep one visible.
- `ConfigProvider` can set `className`, `classNames` and `size` for all `Command` components through `command`.
