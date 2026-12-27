# Combobox

English | [简体中文](./README_zh.md)

A select with a search box: the trigger opens a list that is filtered as the user types. Built on [Radix UI Popover](https://www.radix-ui.com/primitives/docs/components/popover) and [cmdk](https://github.com/pacocoursey/cmdk), and styled with `tailwind-variants`.

For a short list that needs no search, use [`Select`](../select). To run commands rather than pick a value, use [`Command`](../command).

## Usage

```tsx
import { Combobox } from '@skyroc/web-ui';

const frameworks = [
  { label: 'Next.js', value: 'next' },
  { label: 'Remix', value: 'remix' },
  { label: 'Astro', value: 'astro' }
];

const Demo = () => (
  <Combobox
    aria-label="Framework"
    className="max-w-60"
    items={frameworks}
    placeholder="Select framework..."
    searchPlaceholder="Search framework..."
  />
);
```

Choosing an option closes the list. Choosing the current option again clears the selection.

### Controlled

An empty string means nothing is selected; `onValueChange` also receives it when the selection is cleared.

```tsx
const [value, setValue] = useState('next');

<Combobox
  items={frameworks}
  value={value}
  onValueChange={setValue}
/>;
```

Use `open` and `onOpenChange` to control whether the list is open.

### Groups and disabled options

An item with `children` is rendered as a group, with `label` as its heading.

```tsx
<Combobox
  items={[
    {
      label: 'Asia',
      children: [
        { label: 'Shanghai', value: 'asia/shanghai' },
        { label: 'Tokyo', value: 'asia/tokyo' }
      ]
    },
    {
      label: 'Europe',
      children: [
        { label: 'London', value: 'europe/london' },
        { disabled: true, label: 'Paris', value: 'europe/paris' }
      ]
    }
  ]}
/>
```

### Search keywords

Search matches an option's `value`, its `label` when that is a string, and its `keywords`. Add `keywords` for aliases, or when `label` is an element. Group headings are not searched.

```tsx
<Combobox
  empty="No timezone found."
  items={[
    { keywords: ['japan'], label: 'Tokyo', value: 'asia/tokyo' },
    { keywords: ['uk', 'england'], label: 'London', value: 'europe/london' }
  ]}
/>
```

### Icons

`leading` is shown before the label in the list. The trigger shows only the `label` of the selected option.

```tsx
<Combobox
  items={[
    { label: 'Todo', leading: <CircleDashed />, value: 'todo' },
    { label: 'Done', leading: <CircleCheck />, value: 'done' }
  ]}
/>
```

### Sizes

`size` applies to the trigger, the search box and the options.

| Size  | Trigger height | Text |
| ----- | -------------- | ---- |
| `xs`  | 24px           | 10px |
| `sm`  | 28px           | 12px |
| `md`  | 32px           | 14px |
| `lg`  | 36px           | 16px |
| `xl`  | 40px           | 18px |
| `2xl` | 48px           | 20px |

### Styling

`className` applies to the trigger. Use `classNames` for the other parts and `contentProps` for the popover, such as its alignment. The popover is as wide as the trigger by default.

```tsx
<Combobox
  classNames={{ list: 'max-h-48' }}
  contentProps={{ align: 'end', className: 'w-80' }}
  items={frameworks}
/>
```

## API

### Combobox

Other native `button` attributes, such as `disabled` and `id`, are passed to the trigger.

| Prop                | Type                                            | Default         | Description                                                |
| ------------------- | ----------------------------------------------- | --------------- | ---------------------------------------------------------- |
| `items`             | `ComboboxItemData[]`                            | -               | Options and groups to choose from (required)               |
| `value`             | `string`                                        | -               | Selected value (controlled)                                |
| `defaultValue`      | `string`                                        | -               | Initially selected value (uncontrolled)                    |
| `onValueChange`     | `(value: string) => void`                       | -               | Called when the selection changes; `''` when it is cleared |
| `open`              | `boolean`                                       | -               | Whether the list is open (controlled)                      |
| `defaultOpen`       | `boolean`                                       | `false`         | Whether the list is initially open (uncontrolled)          |
| `onOpenChange`      | `(open: boolean) => void`                       | -               | Called when the list opens or closes                       |
| `placeholder`       | `ReactNode`                                     | `'Select...'`   | Trigger content when nothing is selected                   |
| `searchPlaceholder` | `string`                                        | `'Search...'`   | Placeholder of the search box                              |
| `empty`             | `ReactNode`                                     | `'No results.'` | Content shown when no option matches                       |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | Size of the trigger, search box and options                |
| `contentProps`      | `Omit<PopoverContentProps, 'children'>`         | -               | Props for the popover content                              |
| `className`         | `ClassValue`                                    | -               | Trigger class; merged after `classNames.trigger`           |
| `classNames`        | `ComboboxClassNames`                            | -               | Class for each slot                                        |

### ComboboxOptionData

| Field      | Type        | Description                                      |
| ---------- | ----------- | ------------------------------------------------ |
| `label`    | `ReactNode` | Content shown in the list and trigger (required) |
| `value`    | `string`    | Unique, non-empty value of the option (required) |
| `disabled` | `boolean`   | Prevent the option from being selected           |
| `keywords` | `string[]`  | Extra words to match when searching              |
| `leading`  | `ReactNode` | Icon or element shown before the label           |

### ComboboxGroupData

| Field      | Type                   | Description                     |
| ---------- | ---------------------- | ------------------------------- |
| `children` | `ComboboxOptionData[]` | Options in the group (required) |
| `label`    | `ReactNode`            | Group heading                   |

### classNames slots

| Slot            | Element                     |
| --------------- | --------------------------- |
| `trigger`       | Button that opens the list  |
| `value`         | Text in the trigger         |
| `triggerIcon`   | Arrow icon in the trigger   |
| `content`       | Popover container           |
| `inputWrapper`  | Container of the search box |
| `inputIcon`     | Search icon                 |
| `input`         | Search box                  |
| `list`          | Scrollable list of options  |
| `empty`         | Content shown with no match |
| `group`         | Group container             |
| `groupLabel`    | Group heading               |
| `item`          | Option                      |
| `itemIndicator` | Check mark of an option     |

## Accessibility

- The trigger has `role="combobox"`, so its text is not used as its accessible name. Set `aria-label`, or link a `<label>` through `id`.
- Press `Enter` or `Space` on the trigger to open the list, the arrow keys to move between options, `Enter` to choose one and `Esc` to close.

## Notes

- Option values must be unique across all groups.
- Only a single value can be selected.
- No native form field is rendered, so the value is not included in a native form submission. Read it through `onValueChange`.
- The list is rendered in a portal under `body`, so parents with `overflow: hidden` do not clip it.
- `ConfigProvider` can set `className`, `classNames`, `empty`, `placeholder`, `searchPlaceholder` and `size` for all comboboxes through `combobox`.
