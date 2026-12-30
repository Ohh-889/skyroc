# HoverCard

English | [简体中文](./README_zh.md)

A card that appears when the pointer rests on an element, for previewing extra information such as a user profile or a link target. Built on [Radix UI Hover Card](https://www.radix-ui.com/primitives/docs/components/hover-card), and styled with `tailwind-variants`.

For a short text label, use [`Tooltip`](../tooltip). For content that must work on touch screens or that users interact with, use [`Popover`](../popover), which opens on click.

## Usage

```tsx
import { Button, HoverCard } from '@skyroc/web-ui';

const Demo = () => (
  <HoverCard trigger={<Button variant="link">@skyroc</Button>}>
    <h4 className="font-semibold">@skyroc</h4>
    <p>A front-end technology team.</p>
  </HoverCard>
);
```

The card stays open while the pointer is on the trigger or on the card itself.

### Position

The card appears below the trigger, centered. Use `side` to change the side, and `align` in `contentProps` to change the alignment. When there is not enough room, the card moves to the opposite side.

```tsx
<HoverCard
  contentProps={{ align: 'start' }}
  side="right"
  trigger={<Button variant="link">@skyroc</Button>}
>
  Profile details
</HoverCard>
```

### Arrow

```tsx
<HoverCard
  showArrow
  trigger={<Button variant="link">@skyroc</Button>}
>
  Profile details
</HoverCard>
```

### Delay

The card opens after 700ms and closes after 300ms. Keep some `closeDelay` so the pointer has time to move from the trigger to the card.

```tsx
<HoverCard
  closeDelay={150}
  openDelay={200}
  trigger={<Button variant="link">@skyroc</Button>}
>
  Profile details
</HoverCard>
```

### Controlled

```tsx
const [open, setOpen] = useState(false);

<HoverCard
  open={open}
  trigger={<Button variant="link">@skyroc</Button>}
  onOpenChange={setOpen}
>
  Profile details
</HoverCard>;
```

### Sizes

`size` changes the width, padding, text and arrow.

| Size  | Width | Padding | Text |
| ----- | ----- | ------- | ---- |
| `xs`  | 192px | 12px    | 10px |
| `sm`  | 224px | 14px    | 12px |
| `md`  | 256px | 16px    | 14px |
| `lg`  | 288px | 18px    | 16px |
| `xl`  | 320px | 20px    | 18px |
| `2xl` | 384px | 22px    | 20px |

### Styling

`className` applies to the card. Use it to change the width; `w-auto` makes the card fit its content.

```tsx
<HoverCard
  showArrow
  className="w-80"
  classNames={{ arrow: 'fill-primary' }}
  trigger={<Button variant="link">@skyroc</Button>}
>
  Profile details
</HoverCard>
```

### Composing the parts

To control the structure yourself, combine the parts. `size` is not shared through context, so pass it to each part. `HoverCardContent` already renders in a portal.

```tsx
<HoverCardRoot>
  <HoverCardTrigger asChild>
    <Button variant="link">@skyroc</Button>
  </HoverCardTrigger>
  <HoverCardContent size="lg">
    Profile details
    <HoverCardArrow size="lg" />
  </HoverCardContent>
</HoverCardRoot>
```

## API

### HoverCard

| Prop           | Type                                            | Default    | Description                                                                         |
| -------------- | ----------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| `trigger`      | `ReactNode`                                     | -          | Element that opens the card; must be a single React element                         |
| `children`     | `ReactNode`                                     | -          | Card content                                                                        |
| `side`         | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | Side of the trigger on which the card appears; `contentProps.side` takes precedence |
| `showArrow`    | `boolean`                                       | `false`    | Show an arrow pointing to the trigger                                               |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | Width, padding, text and arrow size                                                 |
| `openDelay`    | `number`                                        | `700`      | Delay before opening, in milliseconds                                               |
| `closeDelay`   | `number`                                        | `300`      | Delay before closing, in milliseconds                                               |
| `open`         | `boolean`                                       | -          | Open state, controlled                                                              |
| `defaultOpen`  | `boolean`                                       | `false`    | Initial open state, uncontrolled                                                    |
| `onOpenChange` | `(open: boolean) => void`                       | -          | Called when the open state changes                                                  |
| `className`    | `ClassValue`                                    | -          | Card class; replaces `classNames.content` when both are set                         |
| `classNames`   | `HoverCardClassNames`                           | -          | Class for each slot                                                                 |
| `contentProps` | `HoverCardContentProps`                         | -          | Props passed to `HoverCardContent`, such as `align` and `sideOffset`                |
| `arrowProps`   | `HoverCardArrowProps`                           | -          | Props passed to the arrow; only used when `showArrow` is `true`                     |

`ref` points to the card element.

### HoverCardContent

Also accepts the other Radix `HoverCard.Content` props, such as `collisionPadding` and `onEscapeKeyDown`.

| Prop         | Type                                            | Default    | Description                                   |
| ------------ | ----------------------------------------------- | ---------- | --------------------------------------------- |
| `side`       | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'bottom'` | Side of the trigger on which the card appears |
| `align`      | `'start' \| 'center' \| 'end'`                  | `'center'` | Alignment with the trigger                    |
| `sideOffset` | `number`                                        | `8`        | Distance from the trigger, in pixels          |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | Width, padding and text size                  |
| `className`  | `ClassValue`                                    | -          | Card class                                    |

### classNames slots

| Slot      | Element |
| --------- | ------- |
| `content` | Card    |
| `arrow`   | Arrow   |

## Accessibility

- The card does not open on touch, and screen readers are not told about it. Only use it for extra information that is also available elsewhere, for example on the page the trigger links to.
- It also opens when the trigger receives keyboard focus, so use a focusable trigger such as a link or button. `Esc` closes it.
- Links and buttons inside the card cannot be reached with `Tab`. Use [`Popover`](../popover) if users need them.

## Notes

- Set `size` on `HoverCard`, not in `contentProps`; there it does not change the arrow.
- A `className` in `arrowProps` replaces `classNames.arrow` instead of merging with it.
- `ConfigProvider` can set `className`, `classNames`, `showArrow` and `size` for all hover cards through `hoverCard`.
