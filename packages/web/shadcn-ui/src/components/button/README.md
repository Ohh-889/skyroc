# Button

English | [简体中文](./README_zh.md)

Triggers an action such as submitting a form or opening a dialog. Styled with `tailwind-variants`.

- **`Button`**: the standard button, with variants, colors, icons and a loading state.
- **`ButtonIcon`**: a button that shows only an icon.
- **`ButtonGroup` / `ButtonGroupText` / `ButtonGroupSeparator`**: join related buttons and inputs together.

For a button that stays pressed, use [`Toggle`](../toggle). To collect several actions in one place, use [`DropdownMenu`](../dropdown-menu).

## Usage

```tsx
import { Button } from '@skyroc/web-ui';
import { Plus } from 'lucide-react';

const Demo = () => (
  <Button
    color="success"
    leading={<Plus />}
    onClick={() => console.log('create')}
  >
    Create
  </Button>
);
```

### Variants

| Variant   | Appearance                                                                       |
| --------- | -------------------------------------------------------------------------------- |
| `solid`   | Filled with the theme color (default)                                            |
| `pure`    | Page background and neutral border; `color` only affects the focus ring          |
| `plain`   | Page background and neutral border; border and text use the theme color on hover |
| `outline` | Page background, colored border and text                                         |
| `dashed`  | Same as `outline`, with a dashed border                                          |
| `soft`    | Light tinted background, no border                                               |
| `ghost`   | Transparent, with a light tint on hover                                          |
| `link`    | Colored text, underlined on hover                                                |

`shadow` has no effect on `ghost` and `link`.

### Shapes

| Shape     | Appearance                                           |
| --------- | ---------------------------------------------------- |
| `auto`    | Rounded corners, width follows the content (default) |
| `rounded` | Fully rounded ends, width follows the content        |
| `square`  | Equal width and height, rounded corners              |
| `circle`  | Equal width and height, fully round                  |

### Loading

`loading` disables the button and shows a spinner before the text. If `leading` is set, it is shown instead of the spinner, so pass your own animated icon.

```tsx
<Button loading={saving}>Save</Button>

<Button
  leading={saving ? <Loader className="animate-spin" /> : <Save />}
  loading={saving}
>
  Save
</Button>
```

### Links

Set `asChild` to give a link the appearance of a button. Only the child is rendered, so `leading`, `trailing` and the loading spinner are ignored; put icons inside the child.

```tsx
<Button asChild>
  <a href="/docs">
    <BookOpen />
    Docs
  </a>
</Button>
```

### Icon buttons

Pass the icon as `children`, or pass an [Iconify](https://icon-sets.iconify.design/) name to `icon`. Always add an `aria-label`.

```tsx
<ButtonIcon aria-label="Close">
  <X />
</ButtonIcon>

<ButtonIcon
  aria-label="Settings"
  icon="lucide:settings"
/>
```

The button is square and follows `size`, from 24px (`xs`) to 48px (`2xl`). Set `fitContent` to shrink it to the icon plus a small padding.

```tsx
<ButtonIcon
  aria-label="Close"
  fitContent
  size="lg"
>
  <X />
</ButtonIcon>
```

### Button group

`ButtonGroup` joins its direct children by removing the inner corners and borders. Give the group an `aria-label`.

```tsx
<ButtonGroup aria-label="Playback">
  <Button variant="outline">Previous</Button>
  <Button variant="outline">Next</Button>
</ButtonGroup>
```

Variants without a border need a `ButtonGroupSeparator` between the buttons. In a vertical group, set its `orientation` to `horizontal`.

```tsx
<ButtonGroup
  aria-label="Review"
  orientation="vertical"
>
  <Button color="secondary">Approve</Button>
  <ButtonGroupSeparator orientation="horizontal" />
  <Button color="secondary">Reject</Button>
</ButtonGroup>
```

Use `ButtonGroupText` for static text. With `asChild` it can be the label of an input. Nested groups are spaced apart instead of joined.

```tsx
<ButtonGroup aria-label="Search">
  <ButtonGroup aria-label="Keywords">
    <ButtonGroupText asChild>
      <label htmlFor="query">Keywords</label>
    </ButtonGroupText>
    <Input id="query" />
  </ButtonGroup>
  <ButtonGroup aria-label="Search actions">
    <Button variant="pure">Search</Button>
  </ButtonGroup>
</ButtonGroup>
```

## API

### Button

Also accepts native `button` attributes.

| Prop         | Type                                                                                                    | Default     | Description                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------ |
| `variant`    | `'solid' \| 'pure' \| 'plain' \| 'outline' \| 'dashed' \| 'soft' \| 'ghost' \| 'link'`                  | `'solid'`   | Visual style                                                       |
| `color`      | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                                        |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Height, font size and spacing                                      |
| `shape`      | `'auto' \| 'rounded' \| 'square' \| 'circle'`                                                           | `'auto'`    | Shape                                                              |
| `shadow`     | `'none' \| 'sm' \| 'md' \| 'lg'`                                                                        | `'sm'`      | Shadow                                                             |
| `fitContent` | `boolean`                                                                                               | `false`     | Fit the content with small, even padding instead of a fixed height |
| `leading`    | `ReactNode`                                                                                             | -           | Content before the text                                            |
| `trailing`   | `ReactNode`                                                                                             | -           | Content after the text                                             |
| `loading`    | `boolean`                                                                                               | `false`     | Show the loading state and disable the button                      |
| `disabled`   | `boolean`                                                                                               | `false`     | Disable the button                                                 |
| `asChild`    | `boolean`                                                                                               | `false`     | Render as the child element instead of a `button`                  |
| `className`  | `ClassValue`                                                                                            | -           | Button class                                                       |

### ButtonIcon

Accepts all `Button` props, with different defaults: `variant="ghost"`, `color="accent"` and `shape="square"`. `fitContent` defaults to `true` when `shape` is `auto` or `rounded`.

| Prop        | Type                      | Default | Description                                          |
| ----------- | ------------------------- | ------- | ---------------------------------------------------- |
| `children`  | `ReactNode`               | -       | Icon element; takes precedence over `icon`           |
| `icon`      | `string \| IconifyIcon`   | -       | Iconify icon name or icon data                       |
| `iconProps` | `Omit<IconProps, 'icon'>` | -       | Props passed to `Icon`, such as `width` and `height` |

### ButtonGroup

Also accepts native `div` attributes.

| Prop          | Type                         | Default        | Description      |
| ------------- | ---------------------------- | -------------- | ---------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction |

### ButtonGroupText

Also accepts native `div` attributes.

| Prop      | Type      | Default | Description                                    |
| --------- | --------- | ------- | ---------------------------------------------- |
| `asChild` | `boolean` | `false` | Render as the child element instead of a `div` |

### ButtonGroupSeparator

Also accepts the other `DividerRoot` props, except `size`.

| Prop          | Type                         | Default      | Description                                       |
| ------------- | ---------------------------- | ------------ | ------------------------------------------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | Direction of the line; perpendicular to the group |
| `decorative`  | `boolean`                    | `true`       | Hide the separator from screen readers            |

## Notes

- `type` is not set by default, so a `Button` inside a form submits it. Pass `type="button"` for other actions.
- With `asChild`, `leading`, `trailing` and the loading icon are not rendered; put icons inside the child.
- With `asChild`, `disabled` and `loading` block clicks and set `aria-disabled`, but a link can still receive keyboard focus.
- `loading` does not replace a `leading` you have set; pass an animated icon yourself.
- `loading` on `ButtonIcon` shows the loading icon next to the original one. Use `disabled` instead, and swap in an animated icon yourself.
- `ButtonIcon` has no text, so always set `aria-label`.
- `ButtonGroup` does not pass `size` to its children; set it on each button.
- `ButtonIcon` also uses the `button` defaults from `ConfigProvider`, except `shape`.
