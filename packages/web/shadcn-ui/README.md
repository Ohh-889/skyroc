# @skyroc/web-ui

English | [简体中文](./README_zh.md)

Accessible React components built on [Radix UI](https://www.radix-ui.com/) and [Tailwind CSS](https://tailwindcss.com/). Install the package, or add the source code to your project with the [shadcn CLI](https://ui.shadcn.com/docs/cli).

Works with Next.js, Vite and any other React 19 app.

[Documentation](https://web-ui-docs.skyroc.me/) · [Playground](https://ui-play.skyroc.me) · [Changelog](https://github.com/Ohh-889/skyroc/blob/master/packages/web/shadcn-ui/CHANGELOG.md)

## Features

- **60+ components**: forms, overlays, navigation, data display, layout and chat.
- **Ready-made or composable**: use a complete component such as `Dialog`, or build your own from its parts.
- **Themeable**: semantic colors, built-in color presets, dark mode and runtime theme switching.
- **Consistent sizing**: one `size` scale from `xs` to `2xl`.
- **Global defaults**: set default props for each component with `ConfigProvider`.
- **TypeScript**: written in TypeScript, with type declarations included.

## Requirements

- React and React DOM 19
- Tailwind CSS 4

## Installation

```bash
pnpm add @skyroc/web-ui @skyroc/tailwind-plugin
```

Tailwind CSS must already be set up in your project. If it is not, follow the [Tailwind CSS installation guide](https://tailwindcss.com/docs/installation).

## Setup

Add the following to your main CSS file:

```css
@import 'tailwindcss';
@import '@skyroc/web-ui/tailwind.css';

@plugin '@skyroc/tailwind-plugin';
```

## Usage

```tsx
import { Button, Dialog, Input } from '@skyroc/web-ui';

const EditProfile = () => {
  return (
    <Dialog
      description="Update your name."
      okText="Save"
      title="Edit profile"
      trigger={<Button color="primary">Edit profile</Button>}
      onOk={() => console.log('saved')}
    >
      <Input placeholder="Name" />
    </Dialog>
  );
};
```

In the Next.js App Router, a file that passes event handlers, as above, needs `'use client'` at the top.

### Composing from parts

The parts behind each component are exported from `@skyroc/web-ui/primitives`:

```tsx
import { DialogContent, DialogRoot, DialogTrigger } from '@skyroc/web-ui/primitives';
```

## Adding the source code

To own and edit a component's code, add it with the shadcn CLI instead of installing the package:

```bash
pnpm dlx shadcn@latest add https://ui-play.skyroc.me/r/button.json
```

Replace `button` with the component you need.

## Theming

Choose a color preset and corner radius in CSS:

```css
@plugin '@skyroc/tailwind-plugin' {
  color: blue;
  radius: 0.75;
}
```

Dark mode is on when an ancestor, usually `<html>`, has the `dark` class.

Use `ConfigProvider` to change the theme at runtime and set default props:

```tsx
import { ConfigProvider } from '@skyroc/web-ui';

<ConfigProvider
  button={{ variant: 'outline' }}
  size="lg"
  theme={{ color: 'blue', radius: 0.75 }}
>
  <App />
</ConfigProvider>;
```

See the [theming guide](https://web-ui-docs.skyroc.me/overview/theming) for all options, including right-to-left layouts.

## Contributing

Issues and pull requests are welcome in the [skyroc repository](https://github.com/Ohh-889/skyroc). Read the [contributing guide](https://github.com/Ohh-889/skyroc/blob/master/CONTRIBUTING.md) first.

## License

[MIT](https://github.com/Ohh-889/skyroc/blob/master/LICENSE)
