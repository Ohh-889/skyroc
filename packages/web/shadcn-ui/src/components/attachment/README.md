# Attachment

English | [简体中文](./README_zh.md)

Shows a file with its icon or preview, name, details, upload state and actions. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Attachment`**: pass `media`, `title`, `description` and `actions` and it renders the whole structure. Use this in most cases.
- **`AttachmentRoot` / `AttachmentMedia` / `AttachmentContent` / `AttachmentTitle` / `AttachmentDescription` / `AttachmentActions` / `AttachmentAction` / `AttachmentTrigger`**: compose the parts yourself when you need full control over the markup.

`AttachmentGroup` works with both.

## Usage

```tsx
import { Attachment } from '@skyroc/web-ui';
import { FileText, X } from 'lucide-react';

const Demo = () => (
  <Attachment
    actions={[
      {
        'aria-label': 'Remove report.pdf',
        children: <X />,
        onClick: () => console.log('remove')
      }
    ]}
    description="PDF · 2.4 MB"
    media={<FileText />}
    title="report.pdf"
  />
);
```

Each entry in `actions` is the props of one `AttachmentAction`, with the icon in `children`. Set `key` on the entries when the list can change. For content other than buttons, compose the parts or use `children`.

### States

`state` only changes the appearance. `Attachment` does not upload files or track progress, so supply the matching icon and text yourself.

| State        | Appearance                                |
| ------------ | ----------------------------------------- |
| `idle`       | Dashed border                             |
| `uploading`  | Pulsing title; image media is dimmed      |
| `processing` | Same as `uploading`                       |
| `error`      | Destructive colors; image media is dimmed |
| `done`       | Normal appearance (default)               |

```tsx
<Attachment
  description="Uploading · 64%"
  media={<Spinner aria-hidden />}
  state="uploading"
  title="design.zip"
/>
```

### Image preview

Set `mediaVariant="image"` to make the image cover the media area. The `img` must be a direct child of the media element. Use `orientation="vertical"` to show the attachment as a tile, with the actions in the top corner.

```tsx
<Attachment
  description="JPG · 820 KB"
  media={
    <img
      alt="Shared office"
      src="/studio.jpg"
    />
  }
  mediaVariant="image"
  orientation="vertical"
  title="studio.jpg"
/>
```

### Clickable card

Pass `triggerProps` to cover the whole card with an invisible button. Action buttons stay above it and remain clickable.

```tsx
<Attachment
  media={<FileText />}
  title="notes.txt"
  triggerProps={{
    'aria-label': 'Preview notes.txt',
    onClick: () => setOpen(true)
  }}
/>
```

To open a link instead, put an `AttachmentTrigger` with `asChild` in `children`:

```tsx
<Attachment
  media={<FileText />}
  title="report.pdf"
>
  <AttachmentTrigger asChild>
    <a
      aria-label="Open report.pdf in a new tab"
      href="/report.pdf"
      rel="noreferrer"
      target="_blank"
    />
  </AttachmentTrigger>
</Attachment>
```

### Group

`AttachmentGroup` places attachments in a horizontally scrollable row. The scrollbar is hidden, so add `tabIndex={0}` to allow scrolling with the keyboard.

```tsx
<AttachmentGroup
  aria-label="Project files"
  items={[
    { media: <FileText />, title: 'brief.pdf' },
    { media: <FileSpreadsheet />, title: 'customers.csv' }
  ]}
  role="group"
  tabIndex={0}
/>
```

Each entry in `items` is the props of one `Attachment`. Set `key` on the entries when the list can change. `children` are rendered after `items`, so you can also write the attachments as JSX.

### Styling

```tsx
<Attachment
  classNames={{
    media: 'bg-primary/10 text-primary',
    root: 'w-full',
    title: 'font-semibold'
  }}
  description="PDF · 2.4 MB"
  media={<FileText />}
  title="report.pdf"
/>
```

### Composing the parts

Set `state` and `orientation` on `AttachmentRoot` only; the other parts follow it. `size` is not shared, so pass it to the root, media and description separately.

```tsx
<AttachmentRoot
  size="lg"
  state="error"
>
  <AttachmentMedia size="lg">
    <CircleAlert />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>budget.xlsx</AttachmentTitle>
    <AttachmentDescription size="lg">File is larger than 10 MB</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction aria-label="Retry uploading budget.xlsx">
      <RotateCw />
    </AttachmentAction>
  </AttachmentActions>
</AttachmentRoot>
```

## API

### Attachment

Also accepts native `div` attributes, except that `title` is a `ReactNode`.

| Prop               | Type                                                         | Default        | Description                                                                  |
| ------------------ | ------------------------------------------------------------ | -------------- | ---------------------------------------------------------------------------- |
| `media`            | `ReactNode`                                                  | -              | File icon, spinner or image preview                                          |
| `mediaVariant`     | `'icon' \| 'image'`                                          | `'icon'`       | Kind of media                                                                |
| `title`            | `ReactNode`                                                  | -              | Main text, usually the file name; truncated when too long                    |
| `description`      | `ReactNode`                                                  | -              | Text below the title, such as file size or progress; truncated when too long |
| `actions`          | `AttachmentActionProps[]`                                    | -              | Action buttons; each entry is the props of one `AttachmentAction`            |
| `children`         | `ReactNode`                                                  | -              | Extra content after the actions                                              |
| `state`            | `'idle' \| 'uploading' \| 'processing' \| 'error' \| 'done'` | `'done'`       | Upload state                                                                 |
| `orientation`      | `'horizontal' \| 'vertical'`                                 | `'horizontal'` | Layout direction                                                             |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`              | `'md'`         | Font size, media size and spacing                                            |
| `className`        | `ClassValue`                                                 | -              | Root class; replaces `classNames.root` when both are set                     |
| `classNames`       | `AttachmentClassNames`                                       | -              | Class for each slot                                                          |
| `mediaProps`       | `AttachmentMediaProps`                                       | -              | Props passed to `AttachmentMedia`                                            |
| `contentProps`     | `AttachmentContentProps`                                     | -              | Props passed to `AttachmentContent`                                          |
| `titleProps`       | `AttachmentTitleProps`                                       | -              | Props passed to `AttachmentTitle`                                            |
| `descriptionProps` | `AttachmentDescriptionProps`                                 | -              | Props passed to `AttachmentDescription`                                      |
| `actionsProps`     | `AttachmentActionsProps`                                     | -              | Props passed to `AttachmentActions`                                          |
| `triggerProps`     | `AttachmentTriggerProps`                                     | -              | Props passed to `AttachmentTrigger`, which is rendered only when this is set |

### AttachmentAction

Accepts all `Button` props, with these defaults:

| Prop      | Default    |
| --------- | ---------- |
| `variant` | `'ghost'`  |
| `color`   | `'accent'` |
| `size`    | `'xs'`     |
| `shape`   | `'square'` |
| `shadow`  | `'none'`   |
| `type`    | `'button'` |

### AttachmentTrigger

Also accepts native `button` attributes.

| Prop      | Type      | Default | Description                                       |
| --------- | --------- | ------- | ------------------------------------------------- |
| `asChild` | `boolean` | `false` | Render as the child element instead of a `button` |

### AttachmentGroup

Also accepts native `div` attributes.

| Prop       | Type                | Default | Description                                                        |
| ---------- | ------------------- | ------- | ------------------------------------------------------------------ |
| `items`    | `AttachmentProps[]` | -       | Attachments to render; each entry is the props of one `Attachment` |
| `children` | `ReactNode`         | -       | Extra content after `items`                                        |

### Other parts

The other parts accept the native attributes of their element plus `className`: `span` for `AttachmentTitle` and `AttachmentDescription`, `div` for the rest. `AttachmentRoot` also accepts `state`, `orientation` and `size`; `AttachmentMedia` accepts `variant` (`'icon' | 'image'`) and `size`; `AttachmentDescription` accepts `size`.

### classNames slots

| Slot          | Element                             |
| ------------- | ----------------------------------- |
| `root`        | Outer card                          |
| `media`       | Icon or image area                  |
| `content`     | Container for title and description |
| `title`       | Title                               |
| `description` | Description                         |
| `actions`     | Container for the action buttons    |
| `action`      | Each action button                  |
| `trigger`     | Invisible button covering the card  |

## Notes

- A `className` in an `actions` entry, `mediaProps`, `contentProps`, `titleProps`, `descriptionProps`, `actionsProps` or `triggerProps` replaces the matching `classNames` entry instead of merging with it.
- `AttachmentAction` usually holds only an icon and `AttachmentTrigger` has no visible text, so give both an `aria-label`.
- State changes are not announced to screen readers. Describe the state in `description`, and add a live region if it needs to be announced.
- `size` does not affect `AttachmentAction`; set its `size` separately.
