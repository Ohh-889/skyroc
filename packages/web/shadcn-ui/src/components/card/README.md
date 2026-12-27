# Card

English | [简体中文](./README_zh.md)

Groups related content and actions in a bordered container. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Card`**: pass `title`, `extra` and `footer`, and the full structure is rendered for you. Suitable for most cases.
- **`CardRoot` / `CardHeader` / `CardTitleRoot` / `CardTitle` / `CardContent` / `CardFooter`**: compose the parts yourself when you need full control over the structure.

## Usage

```tsx
import { ButtonIcon, Card } from '@skyroc/web-ui';
import { Rocket, Settings } from 'lucide-react';

const Demo = () => (
  <Card
    footer="Updated 5 minutes ago"
    title="Deployments"
    titleLeading={<Rocket className="size-4" />}
    extra={
      <ButtonIcon aria-label="Settings">
        <Settings />
      </ButtonIcon>
    }
  >
    <p>12 deployments this week.</p>
  </Card>
);
```

`extra` is placed at the end of the header. Without a title, `extra` or `header`, no header is rendered.

### Footer

A string or number is wrapped in `CardFooter`. Any other element is rendered as is, without padding, so wrap it in `CardFooter` yourself.

```tsx
<Card
  title="Delete project"
  footer={
    <CardFooter className="justify-end gap-2">
      <Button variant="outline">Cancel</Button>
      <Button color="destructive">Delete</Button>
    </CardFooter>
  }
>
  This action cannot be undone.
</Card>
```

### Dividers

Set `split` to show dividers between the header, content and footer.

```tsx
<Card
  split
  footer="Footer"
  title="Title"
>
  Content
</Card>
```

### Scrolling content

When the height of the card is limited, the content scrolls while the header and footer stay in place. Set `scrollable={false}` to let the content overflow instead.

```tsx
<Card
  split
  className="h-80"
  title="Activity"
>
  <ActivityList />
</Card>
```

### Custom header

`titleRoot` replaces the title row and keeps `extra`. `header` replaces everything inside the header, including `extra`.

```tsx
<Card
  extra={<Button size="sm">Edit</Button>}
  titleRoot={
    <div>
      <CardTitle>Profile</CardTitle>
      <p className="text-muted-foreground">Visible to your team.</p>
    </div>
  }
>
  Content
</Card>
```

### Composition

`size` is not shared through context, so pass it to each part.

```tsx
<CardRoot
  split
  size="lg"
>
  <CardHeader size="lg">
    <CardTitleRoot
      leading={<Rocket className="size-4" />}
      size="lg"
    >
      <CardTitle size="lg">Title</CardTitle>
    </CardTitleRoot>
  </CardHeader>
  <CardContent size="lg">Content</CardContent>
  <CardFooter size="lg">Footer</CardFooter>
</CardRoot>
```

## API

### Card

Also accepts native `div` attributes, which are passed to the root element.

| Prop             | Type                                            | Default | Description                                              |
| ---------------- | ----------------------------------------------- | ------- | -------------------------------------------------------- |
| `title`          | `ReactNode`                                     | -       | Title; strings and numbers are wrapped in `CardTitle`    |
| `titleLeading`   | `ReactNode`                                     | -       | Content before the title                                 |
| `titleTrailing`  | `ReactNode`                                     | -       | Content after the title                                  |
| `extra`          | `ReactNode`                                     | -       | Content at the end of the header, such as actions        |
| `children`       | `ReactNode`                                     | -       | Card content                                             |
| `footer`         | `ReactNode`                                     | -       | Footer; strings and numbers are wrapped in `CardFooter`  |
| `titleRoot`      | `ReactNode`                                     | -       | Replaces the title row                                   |
| `header`         | `ReactNode`                                     | -       | Replaces the content of the header                       |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Font size and spacing                                    |
| `split`          | `boolean`                                       | `false` | Show dividers between sections                           |
| `scrollable`     | `boolean`                                       | `true`  | Scroll the content when it overflows                     |
| `className`      | `ClassValue`                                    | -       | Root class; replaces `classNames.root` when both are set |
| `classNames`     | `CardUi`                                        | -       | Class for each slot                                      |
| `headerProps`    | `CardHeaderProps`                               | -       | Props passed to `CardHeader`                             |
| `titleRootProps` | `CardTitleRootProps`                            | -       | Props passed to `CardTitleRoot`                          |
| `titleProps`     | `CardTitleProps`                                | -       | Props passed to `CardTitle`                              |
| `contentProps`   | `CardContentProps`                              | -       | Props passed to `CardContent`                            |
| `footerProps`    | `CardFooterProps`                               | -       | Props passed to `CardFooter`                             |

### Subcomponents

All subcomponents render a `div` and accept its native attributes, plus `className` and `size`. Some have additional props:

| Subcomponent    | Additional props      |
| --------------- | --------------------- |
| `CardRoot`      | `split`               |
| `CardTitleRoot` | `leading`, `trailing` |
| `CardContent`   | `scrollable`          |

### classNames slots

| Slot        | Element                                                     |
| ----------- | ----------------------------------------------------------- |
| `root`      | Outermost container                                         |
| `header`    | Header                                                      |
| `titleRoot` | Title row, including the content before and after the title |
| `title`     | Title text                                                  |
| `content`   | Content                                                     |
| `footer`    | Footer                                                      |

## Notes

- `classNames.title` and `titleProps` only apply when `title` is a string or number; `classNames.footer` and `footerProps` only apply when `footer` is.
- `className` in `headerProps`, `titleRootProps`, `titleProps`, `contentProps` and `footerProps` replaces the matching `classNames` entry instead of merging with it.
- The title is a `div`, not a heading. To include it in the document outline, set `titleProps={{ role: 'heading', 'aria-level': 2 }}`.
