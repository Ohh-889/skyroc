# Tooltip

English | [简体中文](./README_zh.md)

A short text label that appears when an element is hovered or focused, for explaining what it does. Built on [Radix UI Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip), and styled with `tailwind-variants`.

For a richer preview, use [`HoverCard`](../hover-card). For content that must work on touch screens or that users interact with, use [`Popover`](../popover), which opens on click.

## Usage

Every tooltip must be inside a `TooltipProvider`, otherwise it throws an error. Add one at the root of the app.

```tsx
import { TooltipProvider } from '@skyroc/web-ui';

const App = () => (
  <TooltipProvider>
    <Page />
  </TooltipProvider>
);
```

Then wrap the trigger and pass `content`.

```tsx
import { Button, Tooltip } from '@skyroc/web-ui';

const Demo = () => (
  <Tooltip content="Save your changes">
    <Button>Save</Button>
  </Tooltip>
);
```

The trigger must be a single React element that accepts a `ref` and passes its props to a DOM element.

### Position

The tooltip appears above the trigger, centered. Use `side` to change the side, and `align` in `contentProps` to change the alignment. When there is not enough room, the tooltip moves to the opposite side.

```tsx
<Tooltip
  content="Save your changes"
  contentProps={{ align: 'start' }}
  side="right"
>
  <Button>Save</Button>
</Tooltip>
```

### Arrow

```tsx
<Tooltip
  showArrow
  content="Save your changes"
>
  <Button>Save</Button>
</Tooltip>
```

### Delay

The tooltip opens after 700ms on hover, and immediately on keyboard focus. After one tooltip closes, others under the same provider open without a delay for the next 300ms.

Set the delay for all tooltips on the provider, or for one tooltip with `delayDuration`.

```tsx
<TooltipProvider delayDuration={300}>
  <Tooltip content="Opens after 300ms">
    <Button>Save</Button>
  </Tooltip>
  <Tooltip
    content="Opens immediately"
    delayDuration={0}
  >
    <Button>Copy</Button>
  </Tooltip>
</TooltipProvider>
```

### Controlled

```tsx
const [open, setOpen] = useState(false);

<Tooltip
  content="Save your changes"
  open={open}
  onOpenChange={setOpen}
>
  <Button>Save</Button>
</Tooltip>;
```

### Disabled buttons

A disabled button does not receive hover or focus. Wrap it in a focusable element and use that as the trigger.

```tsx
<Tooltip content="You do not have permission">
  <span
    className="inline-flex"
    tabIndex={0}
  >
    <Button disabled>Delete</Button>
  </span>
</Tooltip>
```

### Sizes

`size` changes the padding, text and arrow.

| Size  | Horizontal padding | Vertical padding | Text |
| ----- | ------------------ | ---------------- | ---- |
| `xs`  | 8px                | 4px              | 10px |
| `sm`  | 10px               | 5px              | 12px |
| `md`  | 12px               | 6px              | 14px |
| `lg`  | 14px               | 7px              | 16px |
| `xl`  | 16px               | 8px              | 18px |
| `2xl` | 18px               | 10px             | 20px |

### Styling

`className` applies to the tooltip. There is no maximum width, so add `max-w-*` for longer text. When you change the background, change the arrow's `fill-*` as well.

```tsx
<Tooltip
  showArrow
  content="Saves the draft and notifies everyone who follows this page"
  classNames={{
    arrow: 'fill-primary',
    content: 'max-w-60 border-primary bg-primary text-primary-foreground'
  }}
>
  <Button>Save</Button>
</Tooltip>
```

### Composing the parts

To control the structure yourself, combine the parts. `size` is not shared through context, so pass it to each part. `TooltipContent` already renders in a portal.

```tsx
<TooltipRoot>
  <TooltipTrigger asChild>
    <Button>Save</Button>
  </TooltipTrigger>
  <TooltipContent size="lg">
    Save your changes
    <TooltipArrow size="lg" />
  </TooltipContent>
</TooltipRoot>
```

## API

### Tooltip

| Prop                      | Type                                            | Default | Description                                                                                      |
| ------------------------- | ----------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| `content`                 | `ReactNode`                                     | -       | Tooltip content, required                                                                        |
| `children`                | `ReactNode`                                     | -       | Trigger; must be a single React element                                                          |
| `side`                    | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'top'` | Side of the trigger on which the tooltip appears; `contentProps.side` takes precedence           |
| `showArrow`               | `boolean`                                       | `false` | Show an arrow pointing to the trigger                                                            |
| `size`                    | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Padding, text and arrow size                                                                     |
| `delayDuration`           | `number`                                        | -       | Delay before opening on hover, in milliseconds; follows the provider when omitted                |
| `disableHoverableContent` | `boolean`                                       | -       | Close as soon as the pointer leaves the trigger; follows the provider when omitted               |
| `open`                    | `boolean`                                       | -       | Open state, controlled                                                                           |
| `defaultOpen`             | `boolean`                                       | `false` | Initial open state, uncontrolled                                                                 |
| `onOpenChange`            | `(open: boolean) => void`                       | -       | Called when the open state changes                                                               |
| `className`               | `ClassValue`                                    | -       | Tooltip class; replaces `classNames.content` when both are set                                   |
| `classNames`              | `TooltipClassNames`                             | -       | Class for each slot                                                                              |
| `contentProps`            | `TooltipContentProps`                           | -       | Props passed to `TooltipContent`, such as `align` and `sideOffset`; `className` is not supported |
| `arrowProps`              | `TooltipArrowProps`                             | -       | Props passed to the arrow; only used when `showArrow` is `true`                                  |

### TooltipProvider

| Prop                      | Type      | Default | Description                                                                      |
| ------------------------- | --------- | ------- | -------------------------------------------------------------------------------- |
| `delayDuration`           | `number`  | `700`   | Delay before opening on hover, in milliseconds                                   |
| `skipDelayDuration`       | `number`  | `300`   | Time after closing in which another tooltip opens without delay, in milliseconds |
| `disableHoverableContent` | `boolean` | `false` | Close as soon as the pointer leaves the trigger, even when moving to the tooltip |

### TooltipContent

Also accepts the other Radix `Tooltip.Content` props, such as `collisionPadding` and `onEscapeKeyDown`. `ref` points to the tooltip element.

| Prop              | Type                                            | Default    | Description                                      |
| ----------------- | ----------------------------------------------- | ---------- | ------------------------------------------------ |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'top'`    | Side of the trigger on which the tooltip appears |
| `align`           | `'start' \| 'center' \| 'end'`                  | `'center'` | Alignment with the trigger                       |
| `sideOffset`      | `number`                                        | `8`        | Distance from the trigger, in pixels             |
| `avoidCollisions` | `boolean`                                       | `true`     | Move the tooltip when there is not enough room   |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | Padding and text size                            |
| `className`       | `ClassValue`                                    | -          | Tooltip class                                    |

### classNames slots

| Slot      | Element |
| --------- | ------- |
| `content` | Tooltip |
| `arrow`   | Arrow   |

## Accessibility

- The tooltip does not open on touch. Do not put information in it that users need to complete a task.
- It is announced as a description of the trigger, not as its name. Give icon-only buttons an `aria-label` as well.
- Use a focusable trigger, such as a button or link, so that keyboard users can open it. `Esc` closes it.
- Do not put links or buttons in the tooltip; they cannot be reached with the keyboard. Use [`Popover`](../popover) instead.

## Notes

- Only one tooltip is open at a time. It also closes when the trigger is clicked or its container is scrolled.
- Set `size` on `Tooltip`, not in `contentProps`; there it does not change the arrow.
- A `className` in `arrowProps` replaces `classNames.arrow` instead of merging with it.
- `ConfigProvider` can set `className`, `classNames`, `showArrow` and `size` for all tooltips through `tooltip`. It does not replace `TooltipProvider`, which is still required and sets the delays.
