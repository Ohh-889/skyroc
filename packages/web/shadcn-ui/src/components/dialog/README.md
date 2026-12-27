# Dialog

English | [简体中文](./README_zh.md)

A dialog that opens above the page, for forms, details and other general content. Built on [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Dialog`**: pass `trigger`, `title`, `description` and `footer` and it renders the whole structure. Use this in most cases.
- **`DialogRoot` / `DialogTrigger` / `DialogContent`** and the other parts: compose them yourself when you need full control over the markup.

To confirm an important action, such as deleting data, use [`AlertDialog`](../alert-dialog).

## Usage

```tsx
import { Button, Dialog, Input } from '@skyroc/web-ui';

const Demo = () => (
  <Dialog
    description="Update your public name."
    okText="Save"
    title="Edit profile"
    trigger={<Button>Edit profile</Button>}
    onOk={() => saveProfile()}
  >
    <Input
      aria-label="Name"
      placeholder="Name"
    />
  </Dialog>
);
```

### Async submission

Clicking OK closes the dialog. To keep it open until a request finishes, call `event.preventDefault()` in `onOk` and control `open` yourself.

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

async function handleOk(event: React.MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
  setLoading(true);

  try {
    await saveProfile();
    setOpen(false);
  } finally {
    setLoading(false);
  }
}

<Dialog
  okButtonProps={{ loading }}
  okText="Save"
  open={open}
  title="Edit profile"
  trigger={<Button>Edit profile</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
>
  <ProfileFields />
</Dialog>;
```

### Footer

The footer contains only an OK button by default. To add a close button after it, use `footerProps`.

```tsx
<Dialog
  footerProps={{ closeText: 'Cancel', showCloseButton: true }}
  okText="Save"
  title="Notification settings"
  trigger={<Button>Settings</Button>}
/>
```

`footer` replaces the OK button; `null` or `false` hides the whole footer. In a custom footer, `DialogAction` is a button that closes the dialog, and `DialogClose` adds the same behavior to your own button.

```tsx
<Dialog
  title="Invite member"
  trigger={<Button>Invite</Button>}
  footer={
    <>
      <DialogClose>
        <Button variant="outline">Cancel</Button>
      </DialogClose>
      <DialogAction onClick={sendInvite}>Send invite</DialogAction>
    </>
  }
/>
```

### Preventing outside clicks from closing

Pressing Escape or clicking outside closes the dialog. Use `contentProps` to change this; `onEscapeKeyDown` works the same way.

```tsx
<Dialog
  contentProps={{ onInteractOutside: event => event.preventDefault() }}
  title="Edit profile"
  trigger={<Button>Edit profile</Button>}
/>
```

### Long content

When the dialog is taller than the screen, all of it scrolls, including the header and footer. To keep them in view, make only your own content scroll.

```tsx
<Dialog
  okText="Accept"
  title="Terms"
  trigger={<Button>View terms</Button>}
>
  <div className="min-h-0 overflow-y-auto">{terms}</div>
</Dialog>
```

### Sizes

`size` sets the maximum width, font size and spacing.

| Size  | Max width | Font size |
| ----- | --------- | --------- |
| `xs`  | 448px     | 10px      |
| `sm`  | 448px     | 12px      |
| `md`  | 512px     | 14px      |
| `lg`  | 576px     | 16px      |
| `xl`  | 672px     | 18px      |
| `2xl` | 768px     | 20px      |

The default OK button follows `size`. Buttons in a custom `footer` do not; set their `size` yourself.

### Composing the parts

`DialogContent` does not include the portal, overlay or close button. `size` is not shared through context, so pass it to each part that needs it.

```tsx
<DialogRoot>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
      </DialogHeader>
      <DialogClose />
      <p>Content</p>
      <DialogFooter>
        <DialogAction>OK</DialogAction>
      </DialogFooter>
    </DialogContent>
  </DialogPortal>
</DialogRoot>
```

## API

### Dialog

`ref` points to the content element.

| Prop               | Type                                               | Default | Description                                                        |
| ------------------ | -------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| `trigger`          | `ReactNode`                                        | -       | Element that opens the dialog; must be a single React element      |
| `title`            | `ReactNode`                                        | -       | Title                                                              |
| `description`      | `ReactNode`                                        | -       | Text below the title; not rendered when omitted                    |
| `children`         | `ReactNode`                                        | -       | Content between the header and footer                              |
| `footer`           | `ReactNode \| null \| false`                       | -       | Replaces the OK button; `null` or `false` hides the footer         |
| `okText`           | `ReactNode`                                        | `'OK'`  | OK button text                                                     |
| `onOk`             | `(e: React.MouseEvent<HTMLButtonElement>) => void` | -       | Called when OK is clicked                                          |
| `showCloseButton`  | `boolean`                                          | `true`  | Show a close button in the top corner                              |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`    | `'md'`  | Maximum width, font size and spacing                               |
| `open`             | `boolean`                                          | -       | Open state, controlled                                             |
| `defaultOpen`      | `boolean`                                          | `false` | Initial open state, uncontrolled                                   |
| `onOpenChange`     | `(open: boolean) => void`                          | -       | Called when the open state changes                                 |
| `modal`            | `boolean`                                          | `true`  | Block the rest of the page; when `false`, the overlay is not shown |
| `className`        | `ClassValue`                                       | -       | Content class; replaces `classNames.content` when both are set     |
| `classNames`       | `DialogClassNames`                                 | -       | Class for each slot                                                |
| `contentComponent` | `ComponentType<DialogContentProps>`                | -       | Component used instead of `DialogContent`                          |
| `okButtonProps`    | `ButtonProps`                                      | -       | Props passed to the default OK button                              |
| `contentProps`     | `DialogContentProps`                               | -       | Props passed to `DialogContent`                                    |
| `overlayProps`     | `DialogOverlayProps`                               | -       | Props passed to `DialogOverlay`                                    |
| `headerProps`      | `DialogHeaderProps`                                | -       | Props passed to `DialogHeader`                                     |
| `titleProps`       | `DialogTitleProps`                                 | -       | Props passed to `DialogTitle`                                      |
| `descriptionProps` | `DialogDescriptionProps`                           | -       | Props passed to `DialogDescription`                                |
| `footerProps`      | `DialogFooterProps`                                | -       | Props passed to `DialogFooter`                                     |
| `closeProps`       | `DialogCloseProps`                                 | -       | Props passed to the close button in the top corner                 |

### DialogFooter

Also accepts the native `footer` attributes.

| Prop              | Type          | Default   | Description                          |
| ----------------- | ------------- | --------- | ------------------------------------ |
| `showCloseButton` | `boolean`     | `false`   | Add a close button after the content |
| `closeText`       | `ReactNode`   | `'Close'` | Text of the `showCloseButton` button |
| `size`            | same as above | `'md'`    | Spacing and size of the close button |

### Parts

| Part                | Description                                                         |
| ------------------- | ------------------------------------------------------------------- |
| `DialogRoot`        | Manages the open state                                              |
| `DialogTrigger`     | Opens the dialog; use `asChild` to render your own button           |
| `DialogPortal`      | Renders the dialog in `document.body`, or in `container`            |
| `DialogOverlay`     | Backdrop                                                            |
| `DialogContent`     | Dialog container                                                    |
| `DialogHeader`      | Container for the title and description                             |
| `DialogTitle`       | Title                                                               |
| `DialogDescription` | Description                                                         |
| `DialogFooter`      | Container for the action buttons                                    |
| `DialogAction`      | A `Button` that closes the dialog when clicked                      |
| `DialogClose`       | Closes the dialog; renders an icon button when it has no `children` |

### classNames slots

| Slot          | Element                                 |
| ------------- | --------------------------------------- |
| `overlay`     | Backdrop                                |
| `content`     | Dialog container                        |
| `header`      | Container for the title and description |
| `title`       | Title                                   |
| `description` | Description                             |
| `footer`      | Button area                             |
| `close`       | Close button in the top corner          |

## Accessibility

- Always set `title`; it is the accessible name of the dialog.
- The close button in the top corner is named "Close" by default. Translate it with `closeProps={{ 'aria-label': '...' }}`.
- While a modal dialog is open, focus stays inside it. Focus returns to the trigger when it closes.

## Notes

- `onOk` is called only when OK is clicked. Use `onOpenChange` to handle every way of closing.
- An `onClick` in `okButtonProps` replaces `onOk`.
- A `className` in props such as `titleProps` or `footerProps` replaces the matching `classNames` entry instead of merging with it. `contentProps.className` also replaces `className`.
- `className`, `classNames` and `size` can be set for every `Dialog` through `dialog` in `ConfigProvider`.
