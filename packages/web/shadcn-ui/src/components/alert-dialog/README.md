# AlertDialog

English | [简体中文](./README_zh.md)

A modal dialog that asks the user to confirm an important action, such as deleting data. Built on [Radix UI Alert Dialog](https://www.radix-ui.com/primitives/docs/components/alert-dialog) and styled with `tailwind-variants`.

Clicking outside does not close it; pressing Escape does. For general content, use `Dialog`.

## Usage

```tsx
import { AlertDialog, Button } from '@skyroc/web-ui';

const Demo = () => (
  <AlertDialog
    cancelText="Keep"
    description="This action cannot be undone."
    okButtonProps={{ color: 'destructive' }}
    okText="Delete"
    title="Delete project?"
    trigger={<Button color="destructive">Delete</Button>}
    type="destructive"
    onOk={() => deleteProject()}
  />
);
```

`type` only selects the icon. Set the button color with `okButtonProps`.

### Async confirmation

Clicking OK closes the dialog. To keep it open until a request finishes, call `event.preventDefault()` in `onOk` and control `open` yourself.

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

const handleOk = async (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
  setLoading(true);

  try {
    await deleteProject();
    setOpen(false);
  } finally {
    setLoading(false);
  }
};

<AlertDialog
  description="This action cannot be undone."
  okButtonProps={{ loading }}
  open={open}
  title="Delete project?"
  trigger={<Button>Delete</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
/>;
```

### Icon and media

`icon` belongs to the title. `media` has its own tinted box and suits a larger icon or illustration.

```tsx
<AlertDialog
  description="This will permanently delete the project."
  media={<Trash2 />}
  mediaProps={{ className: 'bg-destructive/10 text-destructive' }}
  title="Delete project?"
  trigger={<Button>Delete</Button>}
/>
```

### Composing the parts

This package does not export the root, trigger or portal, so import them from `radix-ui`. `size` is not shared through context; pass it to each part that needs it.

```tsx
import { Portal, Root, Trigger } from 'radix-ui/alert-dialog';

<Root>
  <Trigger asChild>
    <Button>Open</Button>
  </Trigger>
  <Portal>
    <AlertDialogOverlay />
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogDescription>Description</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>OK</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </Portal>
</Root>;
```

## API

### AlertDialog

Also accepts the other Radix Alert Dialog content props, such as `onEscapeKeyDown`.

| Prop                                                                                                               | Type                                                | Default         | Description                                                      |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------- | ---------------------------------------------------------------- |
| `trigger`                                                                                                          | `ReactNode`                                         | -               | Element that opens the dialog; a single React element            |
| `title`                                                                                                            | `ReactNode`                                         | -               | Title                                                            |
| `description`                                                                                                      | `string`                                            | Required        | Text below the title                                             |
| `children`                                                                                                         | `ReactNode`                                         | -               | Content between the header and the footer                        |
| `type`                                                                                                             | `'destructive' \| 'info' \| 'success' \| 'warning'` | -               | Selects the built-in icon                                        |
| `icon`                                                                                                             | `ReactNode`                                         | -               | Icon next to the title; replaces the `type` icon                 |
| `media`                                                                                                            | `ReactNode`                                         | -               | Large icon or illustration in its own box                        |
| `size`                                                                                                             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`     | `'md'`          | Width, font size and spacing                                     |
| `open`                                                                                                             | `boolean`                                           | -               | Open state, controlled                                           |
| `defaultOpen`                                                                                                      | `boolean`                                           | `false`         | Initial open state, uncontrolled                                 |
| `onOpenChange`                                                                                                     | `(open: boolean) => void`                           | -               | Called when the open state changes                               |
| `okText`                                                                                                           | `ReactNode`                                         | `'OK'`          | OK button text                                                   |
| `cancelText`                                                                                                       | `ReactNode`                                         | `'Cancel'`      | Cancel button text                                               |
| `showCancel`                                                                                                       | `boolean`                                           | `true`          | Show the cancel button                                           |
| `onOk`                                                                                                             | `(e: React.MouseEvent<HTMLButtonElement>) => void`  | -               | Called when OK is clicked                                        |
| `onCancel`                                                                                                         | `(e: React.MouseEvent<HTMLButtonElement>) => void`  | -               | Called when Cancel is clicked                                    |
| `footer`                                                                                                           | `ReactNode \| null \| false`                        | -               | Replaces the default buttons; `null` or `false` hides the footer |
| `className`                                                                                                        | `ClassValue`                                        | -               | Content class; replaces `classNames.content` when both are set   |
| `classNames`                                                                                                       | `AlertDialogClassNames`                             | -               | Class for each slot                                              |
| `okButtonProps` / `cancelButtonProps`                                                                              | `ButtonProps`                                       | -               | Props passed to the default buttons                              |
| `overlayProps` / `contentProps` / `headerProps` / `mediaProps` / `titleProps` / `descriptionProps` / `footerProps` | Props of the matching part                          | -               | Props passed to each part                                        |
| `container`                                                                                                        | `Element \| DocumentFragment \| null`               | `document.body` | Portal container                                                 |
| `disabledPortal`                                                                                                   | `boolean`                                           | `false`         | Render in place instead of in a portal                           |
| `forceMount` / `forceMountPortal` / `forceMountOverlay`                                                            | `true`                                              | -               | Keep the content, portal or overlay mounted while closed         |

### classNames slots

| Slot          | Element                                    |
| ------------- | ------------------------------------------ |
| `overlay`     | Backdrop                                   |
| `content`     | Dialog container                           |
| `header`      | Container for media, title and description |
| `media`       | Box around `media`                         |
| `title`       | Title                                      |
| `icon`        | Built-in or custom icon next to the title  |
| `description` | Description                                |
| `footer`      | Button area                                |

## Notes

- Pressing Escape does not call `onCancel`. Use `onOpenChange` to handle every way of closing.
- An `onClick` in `okButtonProps` or `cancelButtonProps` replaces `onOk` or `onCancel`.
- Buttons in a custom `footer` do not close the dialog by themselves. Use `AlertDialogAction` or `AlertDialogCancel`, or control `open`.
- A `className` in props such as `titleProps` or `contentProps` replaces the matching `classNames` entry instead of merging with it.
