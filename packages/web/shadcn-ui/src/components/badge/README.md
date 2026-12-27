# Badge

English | [简体中文](./README_zh.md)

Attaches a dot, count or short label to the corner of another element, such as a button or icon. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Badge`**: wrap the target element and pass `content`. Use this in most cases.
- **`BadgeRoot` / `BadgeContent`**: compose the parts yourself when you need full control over the markup.

## Usage

```tsx
import { Badge, Button } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex gap-4">
    <Badge content="5">
      <Button>Inbox</Button>
    </Badge>
  </div>
);
```

The root shrinks to fit the target, so the badge sits at the target's corner. For a full-width target, add `className="w-full"`.

### Dot

Without `content`, the badge is a plain dot.

```tsx
<Badge color="destructive">
  <Button>Messages</Button>
</Badge>
```

### Count

`Badge` has no maximum and does not hide zero. Format the content and control `open` yourself.

```tsx
<Badge
  content={count > 99 ? '99+' : count}
  open={count > 0}
>
  <Button>Inbox</Button>
</Badge>
```

### Sizes

| Size  | Minimum height |
| ----- | -------------- |
| `xs`  | 8px            |
| `sm`  | 10px           |
| `md`  | 12px           |
| `lg`  | 14px           |
| `xl`  | 16px           |
| `2xl` | 20px           |

A dot is as wide as it is tall. With `content`, the badge grows to fit the text.

### Styling

```tsx
<Badge
  classNames={{
    content: 'ring-2 ring-background',
    root: 'mt-2'
  }}
  content="New"
  position="bottom-right"
>
  <Button>Features</Button>
</Badge>
```

### Composing the parts

Pass `color`, `position` and `size` to `BadgeContent`. This also lets you set native attributes on the badge itself.

```tsx
<BadgeRoot>
  <Button>Server</Button>
  <BadgeContent
    aria-label="Online"
    color="success"
    role="img"
    size="lg"
  />
</BadgeRoot>
```

## API

### Badge

Also accepts native `div` attributes, which are passed to the root along with `ref`.

| Prop         | Type                                                                                                    | Default       | Description                                              |
| ------------ | ------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------- |
| `children`   | `ReactNode`                                                                                             | -             | Element the badge is attached to                         |
| `content`    | `ReactNode`                                                                                             | -             | Badge content; a dot when omitted                        |
| `open`       | `boolean`                                                                                               | `true`        | Whether to render the badge; `children` always render    |
| `color`      | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`   | Theme color                                              |
| `position`   | `'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left'`                                          | `'top-right'` | Corner the badge is centered on                          |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`        | Badge size and font size                                 |
| `className`  | `ClassValue`                                                                                            | -             | Root class; replaces `classNames.root` when both are set |
| `classNames` | `BadgeUi`                                                                                               | -             | Class for each slot                                      |

### Parts

| Part           | Element | Description                                                                       |
| -------------- | ------- | --------------------------------------------------------------------------------- |
| `BadgeRoot`    | `div`   | Positioning container; accepts `className` and native attributes                  |
| `BadgeContent` | `span`  | The badge; accepts `color`, `position`, `size`, `className` and native attributes |

### classNames slots

| Slot      | Element               |
| --------- | --------------------- |
| `root`    | Positioning container |
| `content` | The badge             |

## Notes

- A dot has no text, so screen readers cannot announce it. Describe the state in the target's label, such as `aria-label="Messages, unread"`.
- `position` is mirrored in right-to-left layouts: `top-right` appears at the top left. To offset the badge with `classNames.content`, use `start-*` / `end-*` rather than `left-*` / `right-*`.
- To attach a status to an avatar, use the `badge` prop of [`Avatar`](../avatar/README.md).
