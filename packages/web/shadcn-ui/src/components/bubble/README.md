# Bubble

English | [简体中文](./README_zh.md)

Shows conversational content in a message bubble, with variants, alignment, grouping and reactions. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Bubble`**: pass the message as `children` and reactions as `reactions`. Use this in most cases.
- **`BubbleRoot` / `BubbleContent` / `BubbleReactions`**: compose the parts yourself when you need full control over the markup.

`BubbleGroup` works with both.

## Usage

```tsx
import { BubbleGroup } from '@skyroc/web-ui';
import type { BubbleProps } from '@skyroc/web-ui';

const items: BubbleProps[] = [
  { children: 'When does the review start?', variant: 'muted' },
  { align: 'end', children: 'Ten in the morning' }
];

const Demo = () => <BubbleGroup items={items} />;
```

Each entry of `items` is the props of one `Bubble`; `BubbleGroup` renders the list. Set `key` on each entry when the list can change.

Set `align` on each entry. When you use `Bubble` on its own, `align` only works if the parent is a flex column.

### Variants

| `variant`     | Appearance                                                              |
| ------------- | ----------------------------------------------------------------------- |
| `default`     | Primary background, usually for the current user (default)              |
| `secondary`   | Secondary background                                                    |
| `muted`       | Low-emphasis background                                                 |
| `tinted`      | Light primary background                                                |
| `outline`     | Bordered                                                                |
| `ghost`       | No frame, background or width limit, for assistant text or rich content |
| `destructive` | Light destructive background, for errors and failures                   |

Except for `ghost`, a bubble fits its content, up to 80% of the container width.

### Reactions

```tsx
<Bubble
  reactions={
    <>
      <span>👍</span>
      <span>🔥</span>
    </>
  }
  reactionsProps={{ 'aria-label': 'Reactions: thumbs up, fire', role: 'img' }}
  variant="muted"
>
  It is live
</Bubble>
```

Position the row with `side` and `align` in `reactionsProps`. Reactions extend past the bubble without taking up space, so leave a gap between neighboring bubbles.

### Buttons and links

With `contentProps={{ asChild: true }}` the content renders as its child element:

```tsx
<Bubble
  contentProps={{ asChild: true }}
  variant="outline"
>
  <button
    type="button"
    onClick={onReply}
  >
    I forgot my password
  </button>
</Bubble>
```

### Composition

Set `variant` and `align` on `BubbleRoot` only. `size` is not shared; pass it to both the content and the reactions.

```tsx
<BubbleRoot variant="tinted">
  <BubbleContent size="lg">Got it</BubbleContent>
  <BubbleReactions size="lg">
    <span>👍</span>
  </BubbleReactions>
</BubbleRoot>
```

## API

### Bubble

Also accepts native `div` props.

| Prop             | Type                                                                                       | Default     | Description                                          |
| ---------------- | ------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------------- |
| `children`       | `ReactNode`                                                                                | -           | Bubble content                                       |
| `variant`        | `'default' \| 'secondary' \| 'muted' \| 'tinted' \| 'outline' \| 'ghost' \| 'destructive'` | `'default'` | Visual treatment                                     |
| `align`          | `'start' \| 'end'`                                                                         | `'start'`   | Side of the conversation                             |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                            | `'md'`      | Font size, padding and radius                        |
| `reactions`      | `ReactNode`                                                                                | -           | Reactions or quick action buttons                    |
| `className`      | `ClassValue`                                                                               | -           | Root class; replaces `classNames.root` when both set |
| `classNames`     | `BubbleClassNames`                                                                         | -           | Classes for `root`, `content` and `reactions`        |
| `contentProps`   | `BubbleContentProps`                                                                       | -           | Props for `BubbleContent`                            |
| `reactionsProps` | `BubbleReactionsProps`                                                                     | -           | Props for `BubbleReactions`                          |

### BubbleContent

| Prop      | Type        | Default | Description                                    |
| --------- | ----------- | ------- | ---------------------------------------------- |
| `asChild` | `boolean`   | `false` | Render as the child element instead of a `div` |
| `size`    | `ThemeSize` | `'md'`  | Font size, padding and radius                  |

### BubbleReactions

| Prop    | Type                | Default    | Description                       |
| ------- | ------------------- | ---------- | --------------------------------- |
| `side`  | `'top' \| 'bottom'` | `'bottom'` | Edge of the bubble to overlap     |
| `align` | `'start' \| 'end'`  | `'end'`    | Horizontal position on the bubble |
| `size`  | `ThemeSize`         | `'md'`     | Font size and padding             |

### BubbleGroup

| Prop       | Type            | Default | Description                                                                           |
| ---------- | --------------- | ------- | ------------------------------------------------------------------------------------- |
| `items`    | `BubbleProps[]` | -       | Bubbles to render, each the props of one `Bubble`; set `key` when the list can change |
| `children` | `ReactNode`     | -       | Extra content after `items`                                                           |

## Notes

- `className` in `contentProps` and `reactionsProps` replaces the matching `classNames` entry instead of merging with it.
- Content colors come from data-attribute selectors for `variant`, which outrank plain classes. Add `!` to change them through `classNames.content`, such as `bg-info!`.
- Do not rely on color alone. State the error in the text of a `destructive` bubble.
