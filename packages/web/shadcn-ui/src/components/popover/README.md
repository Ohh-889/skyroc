# Popover

English | [简体中文](./README_zh.md)

A panel that opens next to an element when it is clicked, for short forms, settings and other content users interact with. Built on [Radix UI Popover](https://www.radix-ui.com/primitives/docs/components/popover), and styled with `tailwind-variants`.

There are two ways to use it:

- **`Popover`**: pass `trigger`, `title`, `description` and `children` and it renders the whole structure. Use this in most cases.
- **`PopoverRoot` / `PopoverTrigger` / `PopoverContent`** and the other parts: compose them yourself when you need full control over the markup.

For a short text label, use [`Tooltip`](../tooltip). For a preview shown on hover, use [`HoverCard`](../hover-card). For a list of actions, use [`DropdownMenu`](../dropdown-menu). For content that needs the user's full attention, use [`Dialog`](../dialog).

## Usage

```tsx
import { Button, Input, Popover } from '@skyroc/web-ui';

const Demo = () => (
  <Popover
    className="w-72"
    description="Set the dimensions for the layer."
    title="Dimensions"
    trigger={<Button variant="plain">Edit size</Button>}
  >
    <Input
      aria-label="Width"
      defaultValue="100%"
    />
  </Popover>
);
```

The panel fits its content by default; set a width with `className`. It closes when the user clicks outside, presses `Esc` or clicks the trigger again.

### Position

The panel appears below the trigger, centered. Use `side` and `align` to change it. When there is not enough room, the panel moves to the opposite side.

```tsx
<Popover
  align="start"
  aria-label="Settings"
  side="right"
  trigger={<Button>Settings</Button>}
>
  Settings
</Popover>
```

### Arrow

```tsx
<Popover
  showArrow
  aria-label="Help"
  trigger={<Button>Help</Button>}
>
  Help content
</Popover>
```

### Close button

`closeIcon` is the whole button, not only its icon. It must be a single React element that accepts `onClick`, and you position it yourself.

```tsx
<Popover
  aria-label="Details"
  className="pr-12"
  closeIcon={
    <Button
      aria-label="Close"
      className="absolute right-2 top-2"
      size="xs"
      variant="ghost"
    >
      <X />
    </Button>
  }
  trigger={<Button>Details</Button>}
>
  Details
</Popover>
```

### Controlled

Control `open` to close the panel from its content, for example after saving.

```tsx
const [open, setOpen] = useState(false);

<Popover
  aria-label="Filter"
  open={open}
  trigger={<Button>Filter</Button>}
  onOpenChange={setOpen}
>
  <Button onClick={() => setOpen(false)}>Apply</Button>
</Popover>;
```

### Modal

With `modal`, the rest of the page cannot be scrolled or clicked, and keyboard focus stays inside the panel while it is open.

```tsx
<Popover
  modal
  aria-label="Filter"
  trigger={<Button>Filter</Button>}
>
  Filter options
</Popover>
```

### Anchoring to another element

By default the panel is positioned against the trigger. To use another element, pass it as `children` in `anchorProps`. It is rendered before the trigger.

```tsx
<Popover
  anchorProps={{ children: <span>Project name</span> }}
  aria-label="Rename"
  trigger={<Button>Rename</Button>}
>
  Rename the project
</Popover>
```

### Sizes

`size` changes the padding, text and arrow.

| Size  | Padding | Text |
| ----- | ------- | ---- |
| `xs`  | 12px    | 10px |
| `sm`  | 14px    | 12px |
| `md`  | 16px    | 14px |
| `lg`  | 18px    | 16px |
| `xl`  | 20px    | 18px |
| `2xl` | 22px    | 20px |

### Styling

`className` applies to the panel. Use `classNames` for the other parts.

```tsx
<Popover
  showArrow
  className="w-80"
  classNames={{ arrow: 'fill-primary', title: 'text-primary' }}
  title="Dimensions"
  trigger={<Button>Edit size</Button>}
>
  Content
</Popover>
```

### Composing the parts

Use `PopoverClose` to close the panel from its content. `size` is not shared through context, so pass it to each part. `PopoverContent` does not include a portal; wrap it in `PopoverPortal` to render it in `document.body`.

```tsx
<PopoverRoot>
  <PopoverTrigger asChild>
    <Button>Edit size</Button>
  </PopoverTrigger>
  <PopoverPortal>
    <PopoverContent size="lg">
      <PopoverHeader size="lg">
        <PopoverTitle>Dimensions</PopoverTitle>
        <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
      </PopoverHeader>
      Content
      <PopoverClose asChild>
        <Button>Done</Button>
      </PopoverClose>
      <PopoverArrow size="lg" />
    </PopoverContent>
  </PopoverPortal>
</PopoverRoot>
```

## API

### Popover

Also accepts the props of `PopoverContent` listed below.

| Prop               | Type                                            | Default         | Description                                                                                               |
| ------------------ | ----------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| `trigger`          | `ReactNode`                                     | -               | Element that opens the panel; must be a single React element                                              |
| `title`            | `ReactNode`                                     | -               | Heading at the top of the panel                                                                           |
| `description`      | `ReactNode`                                     | -               | Text below the title                                                                                      |
| `children`         | `ReactNode`                                     | -               | Panel content                                                                                             |
| `closeIcon`        | `ReactNode`                                     | -               | Close button; must be a single React element                                                              |
| `showArrow`        | `boolean`                                       | `false`         | Show an arrow                                                                                             |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | Padding, text and arrow size                                                                              |
| `open`             | `boolean`                                       | -               | Open state, controlled                                                                                    |
| `defaultOpen`      | `boolean`                                       | `false`         | Initial open state, uncontrolled                                                                          |
| `onOpenChange`     | `(open: boolean) => void`                       | -               | Called when the open state changes                                                                        |
| `modal`            | `boolean`                                       | `false`         | Block interaction with the rest of the page while open                                                    |
| `container`        | `Element \| DocumentFragment \| null`           | `document.body` | Element the portal renders into                                                                           |
| `disabledPortal`   | `boolean`                                       | `false`         | Render the panel in place instead of in a portal                                                          |
| `forceMount`       | `true`                                          | -               | Keep the panel mounted when closed; you must hide it yourself. Has no effect with `disabledPortal`        |
| `forceMountPortal` | `true`                                          | -               | Same as `forceMount`                                                                                      |
| `className`        | `ClassValue`                                    | -               | Panel class; replaces `classNames.content` when both are set                                              |
| `classNames`       | `PopoverClassNames`                             | -               | Class for each slot                                                                                       |
| `contentProps`     | `PopoverContentProps`                           | -               | Props passed to `PopoverContent`; override the same props set on `Popover`, except `className` and `size` |
| `headerProps`      | `PopoverHeaderProps`                            | -               | Props passed to the header                                                                                |
| `titleProps`       | `PopoverTitleProps`                             | -               | Props passed to the title                                                                                 |
| `descriptionProps` | `PopoverDescriptionProps`                       | -               | Props passed to the description                                                                           |
| `arrowProps`       | `PopoverArrowProps`                             | -               | Props passed to the arrow                                                                                 |
| `arrowWidth`       | `number`                                        | -               | Arrow width in pixels; follows `size` by default                                                          |
| `arrowHeight`      | `number`                                        | -               | Arrow height in pixels; follows `size` by default                                                         |
| `anchorProps`      | `PopoverAnchorProps`                            | -               | Render an anchor and position the panel against it                                                        |

`ref` points to the panel element.

### PopoverContent

Also accepts the other Radix `Popover.Content` props, such as `alignOffset`, `collisionPadding` and `onOpenAutoFocus`.

| Prop              | Type                                            | Default    | Description                                    |
| ----------------- | ----------------------------------------------- | ---------- | ---------------------------------------------- |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | Side on which the panel appears                |
| `align`           | `'start' \| 'center' \| 'end'`                  | `'center'` | Alignment with the trigger or anchor           |
| `sideOffset`      | `number`                                        | `5`        | Distance from the trigger or anchor, in pixels |
| `avoidCollisions` | `boolean`                                       | `true`     | Move the panel when there is not enough room   |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | Padding and text size                          |
| `className`       | `ClassValue`                                    | -          | Panel class                                    |

### classNames slots

| Slot          | Element                                         |
| ------------- | ----------------------------------------------- |
| `content`     | Panel                                           |
| `header`      | Container for the title and description         |
| `title`       | Title                                           |
| `description` | Description                                     |
| `arrow`       | Arrow                                           |
| `anchor`      | Anchor; only rendered when `anchorProps` is set |

## Accessibility

- The panel has the `dialog` role. `title` and `description` are announced as its name and description; without a `title`, set `aria-label`.
- Use a focusable trigger such as a button, and give an icon-only close button an `aria-label`.
- Focus moves into the panel when it opens and returns to the trigger when it is closed with `Esc`.

## Notes

- A `className` in `headerProps`, `titleProps`, `descriptionProps`, `arrowProps` or `anchorProps` replaces the matching `classNames` entry instead of merging with it.
- `ConfigProvider` can set `className`, `classNames`, `showArrow` and `size` for all popovers through `popover`.
