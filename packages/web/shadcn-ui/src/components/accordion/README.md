# Accordion

English | [简体中文](./README_zh.md)

Groups content into collapsible panels. Built on [Radix UI Accordion](https://www.radix-ui.com/primitives/docs/components/accordion) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Accordion`**: pass an `items` array and it renders the whole structure. Use this in most cases.
- **`AccordionRoot` / `AccordionItem` / `AccordionHeader` / `AccordionTrigger` / `AccordionContent`**: compose the parts yourself when you need full control over the markup.

## Usage

```tsx
import { Accordion } from '@skyroc/web-ui';
import type { AccordionItemData } from '@skyroc/web-ui';
import { Info } from 'lucide-react';

const items: AccordionItemData[] = [
  {
    children: 'Yes. It adheres to the WAI-ARIA design pattern.',
    leading: <Info />,
    title: 'Is it accessible?',
    value: 'accessible'
  },
  {
    children: 'Yes. Use classNames to style each slot.',
    title: 'Can it be styled?',
    value: 'styled'
  }
];

const Demo = () => (
  <Accordion
    collapsible
    defaultValue="accessible"
    items={items}
    type="single"
  />
);
```

### Single and multiple

| Props                       | Behavior                                                              |
| --------------------------- | --------------------------------------------------------------------- |
| `type="single"`             | One panel open at a time. An open panel cannot be closed by clicking it. |
| `type="single" collapsible` | One panel open at a time, and clicking the open panel closes it.      |
| `type="multiple"`           | Any number of panels can be open.                                     |

All panels start closed unless you set `defaultValue` or `value`.

### Controlled

`value` is a `string` for `single` and a `string[]` for `multiple`.

```tsx
const [value, setValue] = useState<string[]>([]);

<Accordion
  items={items}
  type="multiple"
  value={value}
  onValueChange={setValue}
/>;
```

### Icons and slots

`triggerLeading` and `triggerTrailing` apply to every trigger; an item's own `leading` or `trailing` takes precedence. `triggerIcon` replaces the default chevron for all items.

```tsx
<Accordion
  items={items}
  triggerIcon={<Plus />}
  triggerLeading={<Info />}
  type="single"
/>
```

### Styling

```tsx
<Accordion
  classNames={{
    content: 'px-3',
    item: 'border-b-0',
    trigger: 'rounded-md px-3 hover:bg-muted'
  }}
  items={items}
  type="single"
/>
```

### Composing the parts

`size` is not shared through context, so pass it to the root, trigger and content separately.

```tsx
<AccordionRoot
  collapsible
  size="lg"
  type="single"
>
  <AccordionItem value="1">
    <AccordionHeader>
      <AccordionTrigger
        leading={<Info />}
        size="lg"
      >
        Title
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionContent size="lg">Content</AccordionContent>
  </AccordionItem>
</AccordionRoot>
```

## API

### Accordion

Also accepts the other Radix Accordion root props.

| Prop              | Type                                              | Default           | Description                                                    |
| ----------------- | ------------------------------------------------- | ----------------- | -------------------------------------------------------------- |
| `items`           | `AccordionItemData[]`                             | Required          | Items to render                                                |
| `type`            | `'single' \| 'multiple'`                          | Required          | Selection mode                                                 |
| `collapsible`     | `boolean`                                         | `false`           | Allow closing the open panel; `single` only                    |
| `value`           | `string \| string[]`                              | -                 | Open panel(s), controlled                                      |
| `defaultValue`    | `string \| string[]`                              | -                 | Initially open panel(s), uncontrolled                          |
| `onValueChange`   | `(value: string) => void \| (value: string[]) => void` | -            | Called when the open panel(s) change                           |
| `disabled`        | `boolean`                                         | `false`           | Disable the whole accordion                                    |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`   | `'md'`            | Trigger and content spacing                                    |
| `className`       | `ClassValue`                                      | -                 | Root class; replaces `classNames.root` when both are set       |
| `classNames`      | `AccordionClassNames`                             | -                 | Class for each slot                                            |
| `triggerIcon`     | `ReactNode`                                       | `<ChevronDown />` | Expand icon for all triggers                                   |
| `triggerLeading`  | `ReactNode`                                       | -                 | Default content before the title                               |
| `triggerTrailing` | `ReactNode`                                       | -                 | Default content after the title                                |
| `headerProps`     | `AccordionHeaderProps`                            | -                 | Props passed to every header                                   |
| `triggerProps`    | `AccordionTriggerProps`                           | -                 | Props passed to every trigger                                  |
| `contentProps`    | `AccordionContentProps`                           | -                 | Props passed to every content                                  |
| `itemProps`       | `AccordionItemProps`                              | -                 | Props passed to every item; see [Notes](#notes)                |

### AccordionItemData

| Field      | Type        | Default  | Description                                 |
| ---------- | ----------- | -------- | ------------------------------------------- |
| `value`    | `string`    | Required | Unique identifier, also used as the React key |
| `title`    | `ReactNode` | Required | Trigger title                               |
| `children` | `ReactNode` | Required | Panel content                               |
| `leading`  | `ReactNode` | -        | Content before the title                    |
| `trailing` | `ReactNode` | -        | Content after the title                     |
| `disabled` | `boolean`   | `false`  | Disable this item                           |

### classNames slots

| Slot                 | Element                                 |
| -------------------- | --------------------------------------- |
| `root`               | Outer container                         |
| `item`               | Each item; has a bottom border by default |
| `header`             | Wrapper around the trigger              |
| `trigger`            | Clickable button                        |
| `triggerLeadingIcon` | Leading element                         |
| `triggerIcon`        | Expand icon                             |
| `content`            | Collapsible content area                |

## Notes

- `leading`, `triggerLeading` and `triggerIcon` must be a **single React element**. They are rendered through Radix `Slot`, so plain text or multiple nodes throw an error. Wrap text in a `<span>`. `trailing` has no such restriction.
- On `Accordion`, `size` changes spacing but not font size, because it is not forwarded to the root. To change the font size, set a class such as `className="text-base"`, or compose the parts and pass `size` to `AccordionRoot`.
- `itemProps` is spread last, so its `value` and `disabled` override those of every item. Its type requires `value`, which would give all items the same one. Prefer `classNames.item` for styling.
- A `className` in `headerProps`, `triggerProps`, `contentProps` or `itemProps` replaces the matching `classNames` entry instead of merging with it.
