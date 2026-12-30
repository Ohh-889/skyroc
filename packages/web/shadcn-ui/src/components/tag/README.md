# Tag

English | [简体中文](./README_zh.md)

A small inline label for marking the status, category or attributes of an item. Styled with `tailwind-variants`.

To attach a dot or count to the corner of another element, use [`Badge`](../badge/README.md).

## Usage

```tsx
import { Tag } from '@skyroc/web-ui';

const Demo = () => <Tag>New</Tag>;
```

### Variants

| Variant   | Appearance                                                            |
| --------- | --------------------------------------------------------------------- |
| `solid`   | Filled with the theme color (default)                                 |
| `pure`    | Page background, neutral border and text; `color` has no effect       |
| `outline` | Page background, colored border and text                              |
| `soft`    | Light tinted background, colored text, no border                      |
| `ghost`   | Same as `soft`, with a colored border                                 |
| `raw`     | Colored text only, no background or border; the padding still applies |

```tsx
<Tag
  color="success"
  variant="soft"
>
  Active
</Tag>
```

### Shapes

| Shape     | Appearance                |
| --------- | ------------------------- |
| `auto`    | Rounded corners (default) |
| `rounded` | Fully rounded ends        |

### Sizes

`size` changes the height, font size, horizontal padding and the gap between icon and text.

| Size  | Height | Font size |
| ----- | ------ | --------- |
| `xs`  | 14px   | 6px       |
| `sm`  | 16px   | 8px       |
| `md`  | 18px   | 10px      |
| `lg`  | 20px   | 12px      |
| `xl`  | 24px   | 14px      |
| `2xl` | 28px   | 16px      |

### With an icon

Put the icon next to the text. `size` does not affect icons, so set their size yourself.

```tsx
import { Check } from 'lucide-react';

<Tag
  color="success"
  variant="soft"
>
  <Check
    aria-hidden
    className="size-3"
  />
  Verified
</Tag>;
```

### Removable

`Tag` has no close button. Add your own and remove the tag from your state when it is clicked.

```tsx
import { X } from 'lucide-react';

{
  tags.map(tag => (
    <Tag
      key={tag}
      size="lg"
      variant="outline"
    >
      {tag}
      <button
        aria-label={`Remove ${tag}`}
        type="button"
        onClick={() => setTags(prev => prev.filter(item => item !== tag))}
      >
        <X className="size-3" />
      </button>
    </Tag>
  ));
}
```

## API

### Tag

Also accepts native `div` attributes, which are passed to the root element along with `ref`.

| Prop        | Type                                                                                                    | Default     | Description                          |
| ----------- | ------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------ |
| `children`  | `ReactNode`                                                                                             | -           | Tag content                          |
| `color`     | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color; has no effect on `pure` |
| `variant`   | `'solid' \| 'pure' \| 'outline' \| 'soft' \| 'ghost' \| 'raw'`                                          | `'solid'`   | Visual style                         |
| `shape`     | `'auto' \| 'rounded'`                                                                                   | `'auto'`    | Corner shape                         |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Height, font size, padding and gap   |
| `className` | `ClassValue`                                                                                            | -           | Class of the tag                     |

## Notes

- Do not rely on color alone to convey a status. State it in the text as well.
- `Tag` renders a `div`, so it cannot be placed inside a `<p>`.
- The height is fixed and text can wrap. In a narrow container, add `whitespace-nowrap` to keep the text on one line.
- `ConfigProvider` can set `className`, `color`, `shape`, `size` and `variant` for all tags through `tag`. A `className` set on a single tag replaces the global one instead of merging with it.
