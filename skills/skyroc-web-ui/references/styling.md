# Styling

## Size, color and variant

- `size`: `xs`, `sm`, `md` (default), `lg`, `xl`, `2xl`. It is the same scale everywhere.
- `color`, where supported: `primary`, `secondary`, `destructive`, `success`, `warning`, `info`, `accent`, `carbon`. `accent` is a neutral gray.
- `variant` differs by component, so look it up. `Button` has `solid`, `pure`, `plain`, `outline`, `dashed`, `soft`, `ghost` and `link`.

## Classes

`className` styles the main element. `classNames` styles named slots inside a complete component.

```tsx
import { Button, Card } from '@skyroc/web-ui';

export const DangerCard = () => (
  <Card
    className="max-w-md"
    classNames={{ footer: 'justify-end gap-2', title: 'text-destructive' }}
    footer={<Button color="destructive">Delete</Button>}
    title="Delete project"
  >
    This cannot be undone.
  </Card>
);
```

- Tailwind classes you pass win over the built-in ones.
- On most components, a `className` inside a `*Props` object **replaces** the matching `classNames` entry instead of merging with it. Use one of the two.
- On `Dialog`, `className` styles the panel, for example `className="max-w-2xl"` to make it wider.
- Use `start`/`end` classes (`ms-2`, `pe-4`), not `left`/`right`, so that right-to-left layouts work.

## Color classes

| Classes                                | Use                              |
| -------------------------------------- | -------------------------------- |
| `bg-background` `text-foreground`      | Page and main text               |
| `bg-card` `bg-popover`                 | Cards and floating panels        |
| `bg-muted` `text-muted-foreground`     | Quiet areas and secondary text   |
| `bg-accent` `text-accent-foreground`   | Neutral hover and selected fills |
| `border-border` `border-input`         | Dividers and field borders       |
| `bg-primary` `text-primary-foreground` | Main action                      |

`primary`, `destructive`, `success`, `warning`, `info` and `carbon` also have steps from `50` to `950`. Opacity works, as in `bg-primary/10`. These classes follow dark mode, so they need no `dark:` counterpart.

`rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-xl` follow the theme radius. `text-2xs` is 10 px.

## Theme

At build time:

```css
@plugin '@skyroc/tailwind-plugin' {
  color: blue;
  radius: 0.75;
}
```

Presets: `default`, `zinc`, `slate`, `stone`, `gray`, `neutral`, `red`, `rose`, `orange`, `green`, `blue`, `yellow`, `violet`. `radius` is in rem.

Dark mode is on inside an element with the `dark` class, usually `<html>`.

## Defaults with `ConfigProvider`

Package installs only. `size` and `direction` apply to every component, and each component has its own key.

```tsx
import { Button, ConfigProvider } from '@skyroc/web-ui';

export const App = () => (
  <ConfigProvider
    button={{ variant: 'outline' }}
    size="lg"
    theme={{ color: 'blue', radius: 0.75 }}
  >
    <Button>Large and outlined</Button>
  </ConfigProvider>
);
```

- A prop on the component wins over the default.
- Parts such as `DialogContent`, and everything imported from `@skyroc/web-ui/primitives`, ignore these defaults.
- `theme` changes the whole page, because it writes the variables to `:root`.
- For right-to-left, set `direction="rtl"` **and** `dir="rtl"` on `<html>`.
