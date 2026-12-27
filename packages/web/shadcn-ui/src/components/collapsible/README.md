# Collapsible

English | [简体中文](./README_zh.md)

Shows or hides a section of content. Built on [Radix UI Collapsible](https://www.radix-ui.com/primitives/docs/components/collapsible) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Collapsible`**: pass the collapsible part as `content` and the always-visible part as `children`. Suits most cases.
- **`CollapsibleRoot` / `CollapsibleTrigger` / `CollapsibleContent`**: compose the parts yourself when you need full control over the structure.

For a group of related panels, use [`Accordion`](../accordion).

## Usage

`children` stays visible and should contain a `CollapsibleTrigger`. `content` is rendered after it.

```tsx
import { ButtonIcon, Collapsible, CollapsibleTrigger } from '@skyroc/web-ui';
import { ChevronsUpDown } from 'lucide-react';

const Demo = () => (
  <Collapsible content={<p>Shipped on May 12 and delivered on May 15.</p>}>
    <div className="flex items-center justify-between">
      <span>Order #4189</span>

      <CollapsibleTrigger asChild>
        <ButtonIcon aria-label="Toggle details">
          <ChevronsUpDown />
        </ButtonIcon>
      </CollapsibleTrigger>
    </div>
  </Collapsible>
);
```

`CollapsibleTrigger` is an unstyled `button`. Set `asChild` to use your own button instead.

### Initially open

```tsx
<Collapsible
  content={<p>Details</p>}
  defaultOpen
>
  <CollapsibleTrigger>Toggle</CollapsibleTrigger>
</Collapsible>
```

### Controlled

```tsx
const [open, setOpen] = useState(false);

<Collapsible
  content={<p>Details</p>}
  open={open}
  onOpenChange={setOpen}
>
  <CollapsibleTrigger>{open ? 'Hide details' : 'Show details'}</CollapsibleTrigger>
</Collapsible>;
```

### Styling by state

The root, trigger and content all have `data-state`, set to `open` or `closed`. For example, rotate an icon when open:

```tsx
<CollapsibleTrigger className="flex items-center gap-1 [&[data-state=open]>svg]:rotate-180">
  Details
  <ChevronDown className="size-4 transition-transform" />
</CollapsibleTrigger>
```

### Keeping content mounted

Content is removed from the page when closed, so state inside it, such as text typed into an input, is lost. Set `forceMountContent` to keep it mounted. It then stays visible when closed, so hide it with a class:

```tsx
<Collapsible
  classNames={{ content: 'data-[state=closed]:hidden' }}
  content={<Input placeholder="Notes" />}
  forceMountContent
>
  <CollapsibleTrigger>Notes</CollapsibleTrigger>
</Collapsible>
```

Hiding it this way skips the closing animation.

### Custom structure

Compose the parts to change the order, for example to place the trigger below the content.

```tsx
<CollapsibleRoot>
  <p>Summary</p>
  <CollapsibleContent>
    <p>Full description</p>
  </CollapsibleContent>
  <CollapsibleTrigger>Show more</CollapsibleTrigger>
</CollapsibleRoot>
```

## API

### Collapsible

Other native `div` attributes are passed to the root element.

| Prop                | Type                                            | Default | Description                                 |
| ------------------- | ----------------------------------------------- | ------- | ------------------------------------------- |
| `children`          | `ReactNode`                                     | -       | Always-visible part, including the trigger  |
| `content`           | `ReactNode`                                     | -       | Content shown when open                     |
| `open`              | `boolean`                                       | -       | Whether it is open (controlled)             |
| `defaultOpen`       | `boolean`                                       | `false` | Whether it is initially open (uncontrolled) |
| `onOpenChange`      | `(open: boolean) => void`                       | -       | Called when it opens or closes              |
| `disabled`          | `boolean`                                       | `false` | Disable the trigger                         |
| `forceMountContent` | `true`                                          | -       | Keep the content mounted when closed        |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -       | Text size; inherited if not set             |
| `className`         | `ClassValue`                                    | -       | Root class; replaces `classNames.root`      |
| `classNames`        | `CollapsibleClassNames`                         | -       | Class for each slot                         |

### Parts

| Part                 | Element  | Main props                                                                        |
| -------------------- | -------- | --------------------------------------------------------------------------------- |
| `CollapsibleRoot`    | `div`    | `open`, `defaultOpen`, `onOpenChange`, `disabled`, `size`, `className`, `asChild` |
| `CollapsibleTrigger` | `button` | `className`, `asChild`                                                            |
| `CollapsibleContent` | `div`    | `forceMount`, `className`, `asChild`                                              |

### classNames slots

| Slot      | Element                  |
| --------- | ------------------------ |
| `root`    | Outermost container      |
| `content` | Collapsible content area |

## Accessibility

- The trigger sets `aria-expanded`, and `aria-controls` while open. Press `Enter` or `Space` to toggle it.
- An icon-only trigger needs an `aria-label`.

## Notes

- The animation changes the height of the content area. Put vertical padding on an element inside `content` rather than on `classNames.content`, or the content will jump when opening and closing.
- The content area clips overflow, so shadows and focus rings at its edges may be cut off. Add padding inside to leave room.
- `ConfigProvider` can set `className`, `classNames` and `disabled` for all collapsibles through `collapsible`.
