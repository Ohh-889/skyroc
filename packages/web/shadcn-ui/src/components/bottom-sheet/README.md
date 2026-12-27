# BottomSheet

English | [简体中文](./README_zh.md)

A panel that slides up from the bottom of the screen and can be dragged down to close. Suited to mobile actions, filters and short forms. Built on [Vaul](https://vaul.emilkowal.ski/) and styled with `tailwind-variants`.

There are two ways to use it:

- **`BottomSheet`**: pass `trigger`, `title`, `description` and `footer` and it renders the whole structure. Use this in most cases.
- **`BottomSheetRoot` / `BottomSheetTrigger` / `BottomSheetContent`** and the other parts: compose them yourself when you need full control over the markup.

## Usage

```tsx
import { BottomSheet, BottomSheetClose, Button } from '@skyroc/web-ui';

const Demo = () => (
  <BottomSheet
    description="Choose which items to show."
    title="Filters"
    trigger={<Button>Open</Button>}
    footer={
      <>
        <BottomSheetClose>
          <Button variant="outline">Cancel</Button>
        </BottomSheetClose>
        <Button>Apply</Button>
      </>
    }
  >
    <p>Filter options</p>
  </BottomSheet>
);
```

Wrap a button in `BottomSheetClose` to close the sheet when it is clicked. Set `showClose` for a close button in the top corner.

### Controlled

```tsx
const [open, setOpen] = useState(false);

<BottomSheet
  description="Your changes will be saved."
  open={open}
  title="Edit profile"
  trigger={<Button>Edit</Button>}
  onOpenChange={setOpen}
>
  <ProfileForm onSuccess={() => setOpen(false)} />
</BottomSheet>;
```

### Long content

The sheet grows with its content up to a maximum height that leaves a gap at the top of the screen. Beyond that, everything below the knob scrolls, including the header and footer. To keep the footer in view, make only your own content scroll.

```tsx
<BottomSheet
  description="Please read before continuing."
  footer={<Button>Accept</Button>}
  title="Terms"
  trigger={<Button>View terms</Button>}
>
  <div className="max-h-[50dvh] overflow-y-auto">{terms}</div>
</BottomSheet>
```

### Snap points

Vaul measures snap points against the full screen height, so make the sheet full height as well.

```tsx
<BottomSheet
  classNames={{ content: 'h-full max-h-[97%]' }}
  description="Drag up to see more."
  snapPoints={[0.5, 1]}
  title="Places"
  trigger={<Button>Open</Button>}
/>
```

### Background scaling

`shouldScaleBackground` is on by default, but only takes effect when the app's outermost element has `data-vaul-drawer-wrapper`.

```tsx
<div
  data-vaul-drawer-wrapper
  className="min-h-screen bg-background"
>
  {children}
</div>
```

### Styling

The sheet spans the full width of the screen. Its content is centered, with a maximum width set by `size`.

```tsx
<BottomSheet
  classNames={{
    contentBody: 'max-w-sm',
    footer: 'flex-row justify-end',
    overlay: 'bg-black/40'
  }}
  description="Choose which items to show."
  footer={<Button>Apply</Button>}
  title="Filters"
  trigger={<Button>Open</Button>}
/>
```

### Composing the parts

`BottomSheetContent` already includes the portal, overlay, content body and knob. `size` is not shared through context, so pass it to each part separately.

```tsx
<BottomSheetRoot>
  <BottomSheetTrigger asChild>
    <Button>Open</Button>
  </BottomSheetTrigger>
  <BottomSheetContent size="lg">
    <BottomSheetHeader size="lg">
      <BottomSheetTitle size="lg">Title</BottomSheetTitle>
      <BottomSheetDescription size="lg">Description</BottomSheetDescription>
    </BottomSheetHeader>
    <BottomSheetFooter size="lg">
      <BottomSheetClose>
        <Button>Done</Button>
      </BottomSheetClose>
    </BottomSheetFooter>
  </BottomSheetContent>
</BottomSheetRoot>
```

## API

### BottomSheet

Also accepts the other Vaul root props, such as `modal`, `closeThreshold` and `onDrag`. `ref` points to the content element.

| Prop                    | Type                                            | Default | Description                                                     |
| ----------------------- | ----------------------------------------------- | ------- | --------------------------------------------------------------- |
| `trigger`               | `ReactNode`                                     | -       | Element that opens the sheet; must be a single React element    |
| `title`                 | `ReactNode`                                     | -       | Title                                                           |
| `description`           | `ReactNode`                                     | -       | Text below the title; not rendered when omitted                 |
| `children`              | `ReactNode`                                     | -       | Content between the header and footer                           |
| `footer`                | `ReactNode`                                     | -       | Footer content; not rendered when omitted                       |
| `showClose`             | `boolean`                                       | `false` | Show a close button in the top corner                           |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Content width, font size, spacing and knob size                 |
| `open`                  | `boolean`                                       | -       | Open state, controlled                                          |
| `defaultOpen`           | `boolean`                                       | `false` | Initial open state, uncontrolled                                |
| `onOpenChange`          | `(open: boolean) => void`                       | -       | Called when the open state changes                              |
| `dismissible`           | `boolean`                                       | `true`  | Allow closing by dragging, clicking outside or pressing Escape  |
| `shouldScaleBackground` | `boolean`                                       | `true`  | Scale the page behind the sheet; see above                      |
| `snapPoints`            | `(number \| string)[]`                          | -       | Heights the sheet snaps to: 0–1 for a fraction, or a `px` value |
| `activeSnapPoint`       | `number \| string \| null`                      | -       | Current snap point, controlled                                  |
| `setActiveSnapPoint`    | `(snapPoint: number \| string \| null) => void` | -       | Called when the snap point changes                              |
| `classNames`            | `BottomSheetClassNames`                         | -       | Class for each slot                                             |
| `contentProps`          | `BottomSheetContentProps`                       | -       | Props passed to `BottomSheetContent`                            |
| `headerProps`           | `BottomSheetHeaderProps`                        | -       | Props passed to `BottomSheetHeader`                             |
| `titleProps`            | `BottomSheetTitleProps`                         | -       | Props passed to `BottomSheetTitle`                              |
| `descriptionProps`      | `BottomSheetDescriptionProps`                   | -       | Props passed to `BottomSheetDescription`                        |
| `footerProps`           | `BottomSheetFooterProps`                        | -       | Props passed to `BottomSheetFooter`                             |
| `closeProps`            | `BottomSheetCloseProps`                         | -       | Props passed to the `showClose` button                          |

### Parts

| Part                     | Description                                                        |
| ------------------------ | ------------------------------------------------------------------ |
| `BottomSheetRoot`        | Vaul root; manages the open state and dragging                     |
| `BottomSheetTrigger`     | Opens the sheet; use `asChild` to render your own button           |
| `BottomSheetContent`     | The panel, including the portal, overlay, content body and knob    |
| `BottomSheetContentBody` | Scrollable container that sets the content width and padding       |
| `BottomSheetKnob`        | Drag indicator at the top                                          |
| `BottomSheetOverlay`     | Backdrop                                                           |
| `BottomSheetHeader`      | Container for the title and description                            |
| `BottomSheetTitle`       | Title                                                              |
| `BottomSheetDescription` | Description                                                        |
| `BottomSheetFooter`      | Container for the action buttons                                   |
| `BottomSheetClose`       | Closes the sheet; renders an icon button when it has no `children` |

### classNames slots

| Slot          | Element                                 |
| ------------- | --------------------------------------- |
| `overlay`     | Backdrop                                |
| `content`     | The panel                               |
| `contentBody` | Scrollable container below the knob     |
| `knob`        | Drag indicator                          |
| `header`      | Container for the title and description |
| `title`       | Title                                   |
| `description` | Description                             |
| `footer`      | Footer                                  |
| `close`       | The `showClose` button                  |

## Notes

- Always set `title`; it is the accessible name of the sheet.
- A `className` in `headerProps`, `titleProps`, `descriptionProps`, `footerProps` or `closeProps` replaces the matching `classNames` entry instead of merging with it. `contentProps.className` is merged with `classNames.content`, but `contentProps.classNames` replaces the `overlay`, `content`, `contentBody` and `knob` entries.
- Footer buttons are stacked in reverse order, so the last one is at the top. Setting `classNames.footer` removes this forced layout, and from the `sm` breakpoint the buttons are then placed in a row.
- Set Vaul's `handleOnly` to allow dragging only by the knob.
- Only the `bottom` direction is styled. For other sides, use `Drawer`.
