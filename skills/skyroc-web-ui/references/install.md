# Install

Both ways need React 19 and Tailwind CSS 4, already set up in the project.

|                           | npm package                                 | shadcn CLI                                   |
| ------------------------- | ------------------------------------------- | -------------------------------------------- |
| Import from               | `@skyroc/web-ui`                            | Your own path, such as `@/components/button` |
| Change styles             | `className`, `classNames`, `ConfigProvider` | Also by editing the source                   |
| `ConfigProvider` defaults | Yes                                         | No: copied components do not read them       |
| Update                    | Change the version                          | Add the component again and merge your edits |
| Reference                 | Types in `dist`                             | The local source                             |

Choose the package unless the user wants to own and edit the component code.

## npm package

```bash
pnpm add @skyroc/web-ui @skyroc/tailwind-plugin
```

In the main CSS file:

```css
@import 'tailwindcss';
@import '@skyroc/web-ui/tailwind.css';

@plugin '@skyroc/tailwind-plugin';
```

`tailwind.css` makes Tailwind scan the package. Without it, components render without most of their styles. The plugin supplies the color variables and radius.

If the project does not use Tailwind, import the prebuilt `@skyroc/web-ui/style.css` instead. It only contains the classes the library itself uses.

## shadcn CLI

```bash
pnpm dlx shadcn@latest add https://ui-play.skyroc.me/r/button.json
```

Replace `button` with the kebab-case component name. Components it depends on, the npm packages and the `style` item are added too. `https://ui-play.skyroc.me/r/registry.json` lists everything available.

Files go to `components/<name>/`, one folder per component with an `index.ts`. After adding:

- Check that the main CSS file has `@plugin "@skyroc/tailwind-plugin"` and `@import "tw-animate-css"`.
- Import from the folder, such as `@/components/dialog`, using the alias in the project's `tsconfig.json`.
- A project that already has shadcn/ui may have `components/ui/button.tsx`. That is a different component; do not mix the two.

## App setup

- **Tooltips** need one `TooltipProvider` near the root; without it they throw.
- **`message` and `notification`** need one `<Sonner />` near the root.
- **Next.js App Router**: a file that passes event handlers or uses hooks needs `'use client'`.

```tsx
import { Sonner, TooltipProvider } from '@skyroc/web-ui';
import type { ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = (props: ProvidersProps) => {
  const { children } = props;

  return (
    <TooltipProvider>
      {children}
      <Sonner />
    </TooltipProvider>
  );
};
```
