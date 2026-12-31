# Differences from shadcn/ui

## The short names are complete components

In shadcn/ui, `Dialog` is only a root. Here it renders everything from props, and the root has its own name.

| shadcn/ui                                   | Skyroc                                                               |
| ------------------------------------------- | -------------------------------------------------------------------- |
| `Dialog` as a root                          | `DialogRoot`                                                         |
| `Popover` as a root                         | `PopoverRoot`                                                        |
| `Tooltip` as a root                         | `TooltipRoot`                                                        |
| `Accordion` as a root                       | `AccordionRoot`                                                      |
| `Tabs` as a root                            | `TabsRoot`                                                           |
| `Card` as a container                       | `CardRoot`; `Card` also works with only `children`, but adds padding |
| `RadioGroup` with `RadioGroupItem` children | `RadioGroup items`, or `RadioGroupRoot`                              |

The parts are exported from both `@skyroc/web-ui` and `@skyroc/web-ui/primitives`. Prefer `/primitives` when composing. Its `Dialog`, `Button` and so on do not read `ConfigProvider`, so keep importing complete components from the main entry.

```tsx
import { Button } from '@skyroc/web-ui';
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger
} from '@skyroc/web-ui/primitives';

export const CustomDialog = () => (
  <DialogRoot>
    <DialogTrigger asChild>
      <Button>Open</Button>
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay />
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
);
```

`DialogContent` here does **not** include the portal, overlay or close button. `AlertDialog` does not export its root, trigger or portal; import those from `radix-ui/alert-dialog`.

## Button

| shadcn/ui                       | Skyroc                            |
| ------------------------------- | --------------------------------- |
| `variant="default"`             | `variant="solid"`, the default    |
| `variant="destructive"`         | `color="destructive"`             |
| `variant="secondary"`           | `color="secondary"`               |
| `size="default"`                | `size="md"`, the default          |
| `size="icon"`                   | `ButtonIcon` with an `aria-label` |
| Icon as a child                 | `leading` or `trailing`           |
| Spinner as a child while saving | `loading`                         |

## Other components

| shadcn/ui                                      | Skyroc                                                 |
| ---------------------------------------------- | ------------------------------------------------------ |
| `Badge` as a label                             | `Tag`; `Badge` here is a dot or count on a corner      |
| `Sheet`                                        | `Drawer`, with `contentProps={{ side: 'left' }}`       |
| `Drawer` (Vaul)                                | `BottomSheet`                                          |
| `Separator`                                    | `Divider`                                              |
| `Sidebar`                                      | `Layout` with `LayoutSidebar`                          |
| `Kbd`                                          | `KeyboardKey`                                          |
| `ToggleGroup` with `ToggleGroupItem`           | `ToggleGroup items`                                    |
| `Select` with `SelectTrigger` and `SelectItem` | `Select items`; the placeholder goes in `triggerProps` |
| `DropdownMenu` with parts                      | `DropdownMenu items`, with the trigger as `children`   |
| `Toaster` from the `sonner` file               | `Sonner`; call `message`, `notification` or `toast`    |
| `Table`, data table                            | None                                                   |

`Drawer` and `Badge` exist in both with different meanings, so an unchanged import still compiles but does something else.

## Forms

shadcn/ui forms use react-hook-form. Skyroc has its own library with `Form`, `FormField` and `useForm`, and none of the names mean the same thing. Rewrite the form with [forms.md](forms.md); do not translate it line by line.

## Files and imports

- Copied files are in `components/<name>/`, not `components/ui/<name>.tsx`.
- `cn` comes from `@skyroc/utils`, or from `@skyroc/web-ui` in a package install.
- Parts import Radix from the single `radix-ui` package.

## Colors

The semantic class names are the same (`bg-background`, `text-muted-foreground`), so most layout code moves over. The variables hold HSL channels such as `0 0% 100%`; do not paste `oklch(...)` values into them. `success`, `warning`, `info` and `carbon` are added.
