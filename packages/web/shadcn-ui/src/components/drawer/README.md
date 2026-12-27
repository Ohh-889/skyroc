# Drawer

English | [简体中文](./README_zh.md)

A panel that slides in from an edge of the screen, for details, forms or navigation that should not take the user away from the page. Built on [`Dialog`](../dialog) and [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog), and styled with `tailwind-variants`.

For a short task in the center of the screen, use [`Dialog`](../dialog). For a mobile panel that can be dragged to close, use [`BottomSheet`](../bottom-sheet).

## Usage

```tsx
import { Button, Drawer } from '@skyroc/web-ui';

const Demo = () => (
  <Drawer
    closeProps={{ 'aria-label': 'Close' }}
    description="Update your name and email."
    okText="Save"
    title="Edit profile"
    trigger={<Button>Edit</Button>}
    onOk={() => console.log('saved')}
  >
    <p>Form fields</p>
  </Drawer>
);
```

The drawer has a close button in the corner and an OK button in the footer. Both close it when clicked.

### Side

The drawer slides in from the right by default. Set `contentProps.side` to change it.

```tsx
<Drawer
  contentProps={{ side: 'left' }}
  description="Go to another page."
  title="Navigation"
  trigger={<Button>Menu</Button>}
>
  <nav>Links</nav>
</Drawer>
```

`left` and `right` drawers are as tall as the screen. They take up three quarters of its width, and at most 384px from the `sm` breakpoint. `top` and `bottom` drawers are as wide as the screen and grow with their content, leaving a gap at the opposite edge.

### Controlled

```tsx
const [open, setOpen] = useState(false);

<Drawer
  description="Details of the selected order."
  open={open}
  title="Order #4189"
  trigger={<Button>View</Button>}
  onOpenChange={setOpen}
>
  <p>Order details</p>
</Drawer>;
```

`trigger` can be omitted when the drawer is opened from elsewhere.

### Async submit

To keep the drawer open until a request finishes, call `event.preventDefault()` in `onOk` and close it yourself.

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

const handleOk = async (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
  setLoading(true);

  try {
    await saveProfile();
    setOpen(false);
  } finally {
    setLoading(false);
  }
};

<Drawer
  description="Update your name and email."
  okButtonProps={{ loading }}
  open={open}
  title="Edit profile"
  trigger={<Button>Edit</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
/>;
```

### Footer

`footer` replaces the OK button; `null` or `false` removes the footer. Wrap a button in `DialogClose` to close the drawer when it is clicked.

```tsx
<Drawer
  description="Choose which items to show."
  title="Filters"
  trigger={<Button>Filter</Button>}
  footer={
    <>
      <DialogClose>
        <Button variant="outline">Cancel</Button>
      </DialogClose>
      <Button>Apply</Button>
    </>
  }
>
  <p>Filter options</p>
</Drawer>
```

### Long content

Content that does not fit scrolls between the header and the footer, which stay in view. Set `scrollable={false}` to turn this off, for example when a focus ring or shadow at the edge of the content is cut off. The content must then fit in the drawer.

### Sizes

`size` changes the text size and spacing, not the width of the drawer. It does not apply to the OK button; use `okButtonProps.size` for that.

| Size  | Text | Title |
| ----- | ---- | ----- |
| `xs`  | 10px | 12px  |
| `sm`  | 12px | 14px  |
| `md`  | 14px | 16px  |
| `lg`  | 16px | 18px  |
| `xl`  | 18px | 20px  |
| `2xl` | 20px | 24px  |

### Styling

`className` applies to the panel. Use it to change the width, and `classNames` for the other parts.

```tsx
<Drawer
  className="w-full sm:max-w-xl"
  classNames={{ overlay: 'bg-black/40' }}
  description="Details of the selected order."
  title="Order #4189"
  trigger={<Button>View</Button>}
/>
```

### Composing the parts

To control the structure yourself, combine `DrawerContent` with the parts of `Dialog`. `size` is not shared through context, so pass it to each part.

```tsx
<DialogRoot>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DrawerContent side="left">
      <DialogHeader>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
      </DialogHeader>
      <div className="grow overflow-auto">Content</div>
    </DrawerContent>
  </DialogPortal>
</DialogRoot>
```

## API

### Drawer

| Prop               | Type                                               | Default | Description                                                            |
| ------------------ | -------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `trigger`          | `ReactNode`                                        | -       | Element that opens the drawer; must be a single React element          |
| `title`            | `ReactNode`                                        | -       | Title                                                                  |
| `description`      | `ReactNode`                                        | -       | Text below the title; not rendered when omitted                        |
| `children`         | `ReactNode`                                        | -       | Content between the header and the footer                              |
| `scrollable`       | `boolean`                                          | `true`  | Scroll the content when it does not fit                                |
| `footer`           | `ReactNode \| null \| false`                       | -       | Replaces the OK button; `null` or `false` removes the footer           |
| `okText`           | `ReactNode`                                        | `'OK'`  | OK button text                                                         |
| `onOk`             | `(e: React.MouseEvent<HTMLButtonElement>) => void` | -       | Called when OK is clicked                                              |
| `showCloseButton`  | `boolean`                                          | `true`  | Show the close button in the corner                                    |
| `open`             | `boolean`                                          | -       | Open state, controlled                                                 |
| `defaultOpen`      | `boolean`                                          | `false` | Initial open state, uncontrolled                                       |
| `onOpenChange`     | `(open: boolean) => void`                          | -       | Called when the open state changes                                     |
| `modal`            | `boolean`                                          | `true`  | Block the rest of the page; when `false`, the backdrop is also removed |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`    | `'md'`  | Text size and spacing                                                  |
| `className`        | `ClassValue`                                       | -       | Panel class; replaces `classNames.content` when both are set           |
| `classNames`       | `DrawerClassNames`                                 | -       | Class for each slot                                                    |
| `contentProps`     | `DrawerContentProps`                               | -       | Props passed to `DrawerContent`, such as `side`                        |
| `overlayProps`     | `DialogOverlayProps`                               | -       | Props passed to the backdrop                                           |
| `headerProps`      | `DialogHeaderProps`                                | -       | Props passed to the header                                             |
| `titleProps`       | `DialogTitleProps`                                 | -       | Props passed to the title                                              |
| `descriptionProps` | `DialogDescriptionProps`                           | -       | Props passed to the description                                        |
| `footerProps`      | `DialogFooterProps`                                | -       | Props passed to the footer                                             |
| `closeProps`       | `DialogCloseProps`                                 | -       | Props passed to the close button                                       |
| `okButtonProps`    | `ButtonProps`                                      | -       | Props passed to the OK button; its `onClick` replaces `onOk`           |

### DrawerContent

Also accepts the other Radix `Dialog.Content` props, such as `onEscapeKeyDown` and `onInteractOutside`.

| Prop        | Type                                            | Default   | Description                       |
| ----------- | ----------------------------------------------- | --------- | --------------------------------- |
| `side`      | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'right'` | Edge from which the drawer slides |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | Text size and spacing             |
| `className` | `ClassValue`                                    | -         | Panel class                       |

### classNames slots

| Slot          | Element                                 |
| ------------- | --------------------------------------- |
| `overlay`     | Backdrop                                |
| `content`     | Panel                                   |
| `header`      | Container for the title and description |
| `title`       | Title                                   |
| `description` | Description                             |
| `footer`      | Footer                                  |
| `close`       | Close button in the corner              |

## Accessibility

- Always set `title`; it is the accessible name of the drawer.
- The close button contains only an icon. Name it with `closeProps={{ 'aria-label': 'Close' }}`.
- Without a `description`, Radix logs a warning in development. Pass `contentProps={{ 'aria-describedby': undefined }}` if none is needed.
- Focus stays inside the drawer while it is open. `Esc` or a click outside closes it, and focus returns to the trigger.

## Notes

- On `Drawer`, `contentProps.className` and `contentProps.size` have no effect. Use `className` and `size`.
- A `className` in `overlayProps`, `headerProps`, `titleProps`, `descriptionProps`, `footerProps` or `closeProps` replaces the matching `classNames` entry instead of merging with it.
- `left` and `right` are physical directions and do not swap in right-to-left layouts.
- `ConfigProvider` can set `classNames` and `size` for all drawers through `drawer`.
