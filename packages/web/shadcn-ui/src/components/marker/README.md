# Marker

English | [简体中文](./README_zh.md)

Shows a status, system note, bordered row or labeled separator in a conversation. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Marker`**: pass the text as `children` and an icon as `icon`. Use this in most cases.
- **`MarkerRoot` / `MarkerIcon` / `MarkerContent`**: compose the parts yourself, for example to render the marker as a link or button.

## Usage

```tsx
import { Marker } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const Demo = () => (
  <>
    <Marker variant="separator">Today</Marker>
    <Marker icon={<Search />}>Explored 4 files</Marker>
  </>
);
```

### Variants

| `variant`   | Appearance                             |
| ----------- | -------------------------------------- |
| `default`   | Inline row (default)                   |
| `border`    | Inline row with a line below           |
| `separator` | Centered content with a line each side |

### Status

Set `role="status"` for progress that changes, so assistive technology announces it. The icon is hidden from assistive technology, so put the meaning in the text.

```tsx
<Marker
  icon={<Spinner />}
  role="status"
>
  Running tests
</Marker>
```

### Links and buttons

Compose the parts and set `asChild` on `MarkerRoot`:

```tsx
<MarkerRoot asChild>
  <button
    type="button"
    onClick={onRevert}
  >
    <MarkerIcon>
      <RotateCcw />
    </MarkerIcon>
    <MarkerContent>Revert this change</MarkerContent>
  </button>
</MarkerRoot>
```

## API

### Marker

Also accepts native `div` props.

| Prop           | Type                                            | Default     | Description                                          |
| -------------- | ----------------------------------------------- | ----------- | ---------------------------------------------------- |
| `children`     | `ReactNode`                                     | -           | Marker text                                          |
| `icon`         | `ReactNode`                                     | -           | Decorative icon before the text                      |
| `variant`      | `'default' \| 'border' \| 'separator'`          | `'default'` | Layout                                               |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Font size, gap and icon size                         |
| `className`    | `ClassValue`                                    | -           | Root class; replaces `classNames.root` when both set |
| `classNames`   | `MarkerClassNames`                              | -           | Classes for `root`, `icon` and `content`             |
| `iconProps`    | `MarkerIconProps`                               | -           | Props for `MarkerIcon`                               |
| `contentProps` | `MarkerContentProps`                            | -           | Props for `MarkerContent`                            |

### MarkerRoot

Accepts `variant`, `size` and native `div` props.

| Prop      | Type      | Default | Description                                    |
| --------- | --------- | ------- | ---------------------------------------------- |
| `asChild` | `boolean` | `false` | Render as the child element instead of a `div` |

`MarkerIcon` and `MarkerContent` accept native `span` props.

## Notes

- `className` in `iconProps` and `contentProps` replaces the matching `classNames` entry instead of merging with it.
- Icons that set their own `size-*` class, including `Spinner`, do not follow the marker `size`. Pass `size` to `Spinner` as well.
- Do not add `role="separator"` to a separator with text; its text would not be announced.
- Give an icon-only marker a `role="img"` and an `aria-label`.
