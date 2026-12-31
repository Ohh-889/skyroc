# Icon

English | [简体中文](./README_zh.md)

Renders an SVG icon from Iconify. Pass the name of any icon from the [Iconify icon sets](https://icon-sets.iconify.design/). Built on [`@iconify/react`](https://iconify.design/docs/icon-components/react/).

For a button that shows only an icon, use `ButtonIcon` from [`Button`](../button), which accepts the same icon names.

## Usage

An icon name is the prefix of the icon set and the name of the icon, separated by a colon.

```tsx
import { Icon } from '@skyroc/web-ui';

const Demo = () => <Icon icon="lucide:settings" />;
```

### Size

The icon is `1.25em` wide and high, so it follows the font size. Set `width` and `height` for a fixed size.

```tsx
<Icon
  height={24}
  icon="lucide:settings"
  width={24}
/>
```

### Color

Single-color icons inherit the text color. Set it with `text-*` or `color`. Icons with their own palette, such as `logos:react`, keep their colors.

```tsx
<Icon
  className="text-primary"
  icon="lucide:heart"
/>
```

### Animation and transforms

```tsx
<Icon
  className="animate-spin"
  icon="lucide:loader-circle"
/>

<Icon
  icon="lucide:arrow-up"
  rotate={1}
/>

<Icon
  flip="horizontal"
  icon="lucide:log-out"
/>
```

## API

### Icon

Also accepts the other Iconify props and native `<svg>` attributes.

| Prop        | Type                     | Default    | Description                                                      |
| ----------- | ------------------------ | ---------- | ---------------------------------------------------------------- |
| `icon`      | `IconifyIcon \| string`  | Required   | Icon name, or icon data                                          |
| `width`     | `string \| number`       | `'1.25em'` | Width                                                            |
| `height`    | `string \| number`       | `'1.25em'` | Height                                                           |
| `color`     | `string`                 | -          | Any CSS color                                                    |
| `inline`    | `boolean`                | `false`    | Align the icon with the text baseline                            |
| `rotate`    | `string \| number`       | -          | Rotation, as an angle such as `'90deg'` or a number of 90° turns |
| `flip`      | `string`                 | -          | `'horizontal'`, `'vertical'` or `'horizontal,vertical'`          |
| `fallback`  | `ReactNode`              | -          | Shown until the icon is loaded                                   |
| `ssr`       | `boolean`                | `false`    | Render the icon at once if its data is already available         |
| `onLoad`    | `(name: string) => void` | -          | Called when the icon data is loaded                              |
| `className` | `string`                 | -          | Class of the icon                                                |

## Accessibility

- The icon has `aria-hidden` by default, which is right when there is text next to it.
- When the icon is the only content, name the parent control. To name the icon itself, set both `aria-label` and `aria-hidden={false}`; `aria-label` alone has no effect.

## Notes

- Icon data is loaded from the public Iconify API at runtime, so nothing is shown at first, or when offline. To avoid the request, pass icon data to `icon`, or register the icon set with `addCollection` from `@iconify/react`.
- A wrong icon name does not cause an error; nothing is rendered. Check the name on the Iconify site.
- `size-*` classes work, but `text-*` size classes only change the icon while `width` and `height` are in `em`.
- `ConfigProvider` can set `className`, `color`, `height`, `inline` and `width` for all icons through `icon`.
