# Empty

English | [简体中文](./README_zh.md)

A placeholder for when there is nothing to show, such as an empty list or a search without results. It can include an icon, a title, a description and actions. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Empty`**: pass `media`, `title`, `description` and `children`, and the full structure is rendered for you. Suitable for most cases.
- **`EmptyRoot` / `EmptyHeader` / `EmptyMedia` / `EmptyTitle` / `EmptyDescription` / `EmptyContent`**: compose the parts yourself when you need full control over the structure.

## Usage

```tsx
import { Button, Empty } from '@skyroc/web-ui';
import { FolderPlus } from 'lucide-react';

const Demo = () => (
  <Empty
    description="Create your first project to get started."
    media={<FolderPlus />}
    mediaVariant="icon"
    title="No projects yet"
  >
    <Button>Create project</Button>
  </Empty>
);
```

Every part is optional; parts you leave out are not rendered.

### Media

By default `media` is shown as is, which suits illustrations and avatars. Set `mediaVariant="icon"` to place an icon in a tinted square; the square and the icon follow `size`.

```tsx
<Empty
  media={<Inbox className="size-12 text-muted-foreground" />}
  title="No messages"
/>
```

### Multiple actions

`children` are stacked vertically. Wrap them to place them side by side.

```tsx
<Empty title="No projects yet">
  <div className="flex gap-2">
    <Button>Create project</Button>
    <Button variant="outline">Import project</Button>
  </div>
</Empty>
```

### Border

There is no border by default. Add `border` to show a dashed one.

```tsx
<Empty
  className="border"
  title="No files"
/>
```

### Sizes

`size` sets the padding, spacing, font sizes and the size of the `icon` media.

| Size  | Title | Description | Icon square |
| ----- | ----- | ----------- | ----------- |
| `xs`  | 14px  | 10px        | 32px        |
| `sm`  | 16px  | 12px        | 36px        |
| `md`  | 18px  | 14px        | 40px        |
| `lg`  | 20px  | 16px        | 48px        |
| `xl`  | 20px  | 18px        | 56px        |
| `2xl` | 24px  | 20px        | 64px        |

Buttons in `children` do not follow `size`; set their `size` yourself.

### Composing the parts

`size` is not shared through context, so pass it to each part that needs it.

```tsx
<EmptyRoot>
  <EmptyHeader>
    <EmptyMedia variant="icon">
      <Inbox />
    </EmptyMedia>
    <EmptyTitle>No messages</EmptyTitle>
    <EmptyDescription>Messages you receive will show up here.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button>Refresh</Button>
  </EmptyContent>
</EmptyRoot>
```

## API

### Empty

Also accepts the native `div` attributes. `ref` points to the root element.

| Prop               | Type                                            | Default     | Description                                                   |
| ------------------ | ----------------------------------------------- | ----------- | ------------------------------------------------------------- |
| `media`            | `ReactNode`                                     | -           | Icon, avatar or illustration above the title                  |
| `mediaVariant`     | `'default' \| 'icon'`                           | `'default'` | Show `media` as is, or in a tinted square                     |
| `title`            | `ReactNode`                                     | -           | Title                                                         |
| `description`      | `ReactNode`                                     | -           | Text below the title; links directly inside it are underlined |
| `children`         | `ReactNode`                                     | -           | Actions or other content below the header                     |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Padding, spacing and font sizes                               |
| `className`        | `ClassValue`                                    | -           | Root class; replaces `classNames.root` when both are set      |
| `classNames`       | `EmptyClassNames`                               | -           | Class for each slot                                           |
| `headerProps`      | `EmptyHeaderProps`                              | -           | Props passed to `EmptyHeader`                                 |
| `mediaProps`       | `EmptyMediaProps`                               | -           | Props passed to `EmptyMedia`                                  |
| `titleProps`       | `EmptyTitleProps`                               | -           | Props passed to `EmptyTitle`                                  |
| `descriptionProps` | `EmptyDescriptionProps`                         | -           | Props passed to `EmptyDescription`                            |
| `contentProps`     | `EmptyContentProps`                             | -           | Props passed to `EmptyContent`                                |

### Parts

All parts render a `div` and accept `size`, `className` and the native attributes.

| Part               | Description                                                      |
| ------------------ | ---------------------------------------------------------------- |
| `EmptyRoot`        | Outer container; centers the content and fills a flex parent     |
| `EmptyHeader`      | Container for the media, title and description                   |
| `EmptyMedia`       | Container for the icon or illustration; `variant` sets its style |
| `EmptyTitle`       | Title                                                            |
| `EmptyDescription` | Description                                                      |
| `EmptyContent`     | Container for the actions                                        |

### classNames slots

| Slot          | Element                                        |
| ------------- | ---------------------------------------------- |
| `root`        | Outer container                                |
| `header`      | Container for the media, title and description |
| `media`       | Container for `media`                          |
| `title`       | Title                                          |
| `description` | Description                                    |
| `content`     | Container for `children`                       |

## Accessibility

- The title is a `div`, not a heading. If it should be one, use `titleProps={{ role: 'heading', 'aria-level': 2 }}`.

## Notes

- The header and content are each at most 384px wide. Change this with `classNames.header` and `classNames.content`.
- A `className` in props such as `titleProps` or `contentProps` replaces the matching `classNames` entry instead of merging with it.
- `className`, `classNames`, `mediaVariant` and `size` can be set for every `Empty` through `empty` in `ConfigProvider`.
