# List

English | [简体中文](./README_zh.md)

Displays a vertical list of items, each with a title, a description, and content on either side. Styled with `tailwind-variants`.

There are two ways to use it:

- **`List`**: pass `items`, and the full structure is rendered for you. Suitable for most cases.
- **`ListRoot` / `ListItem` / `ListContent` / `ListTitle` / `ListDescription`**: compose the parts yourself when you need full control over the structure.

## Usage

```tsx
import { List } from '@skyroc/web-ui';
import { Bell, ChevronRight, Settings } from 'lucide-react';

const items = [
  {
    description: 'You have 3 unread messages.',
    leading: <Bell />,
    title: 'Notifications'
  },
  {
    description: 'Manage your account settings.',
    leading: <Settings />,
    title: 'Settings'
  }
];

const Demo = () => (
  <List
    items={items}
    trailing={<ChevronRight />}
  />
);
```

`leading` and `trailing` on `List` apply to every item. Set them on an item to override them.

### Additional content

`content` is displayed below the title and description.

```tsx
<List
  items={[
    {
      content: <span className="text-xs text-muted-foreground">5 minutes ago</span>,
      description: 'Version 1.2.0 is live.',
      title: 'Deployment finished'
    }
  ]}
/>
```

### Dividers

A divider is shown after every item except the last. Set `divider` on an item to `false` to hide it, or to an element to replace it. The divider is wrapped in an `<li>`, so do not pass an `<li>` yourself.

```tsx
<List
  items={[
    { divider: false, title: 'No divider below' },
    { divider: <Divider border="dashed" />, title: 'Dashed divider below' },
    { title: 'Last item' }
  ]}
/>
```

### Sizes

`size` changes the font size and spacing.

```tsx
<List
  items={items}
  size="lg"
/>
```

### Composition

`size` is not shared through context, so pass it to each part. Dividers are not added automatically.

```tsx
<ListRoot size="lg">
  <ListItem size="lg">
    <Bell />
    <ListContent size="lg">
      <ListTitle size="lg">Notifications</ListTitle>
      <ListDescription size="lg">You have 3 unread messages.</ListDescription>
    </ListContent>
    <ChevronRight />
  </ListItem>
</ListRoot>
```

`ListItemUI` renders a complete item from the same props as an entry in `items`, and can be used inside `ListRoot`. Its divider is hidden unless `divider` is set.

## API

### List

Also accepts native `<ul>` attributes, which are passed to the root element. `children` is ignored.

| Prop               | Type                                            | Default | Description                                              |
| ------------------ | ----------------------------------------------- | ------- | -------------------------------------------------------- |
| `items`            | `ListItemUIProps[]`                             | -       | Items to display, required                               |
| `leading`          | `ReactNode`                                     | -       | Content at the start of every item                       |
| `trailing`         | `ReactNode`                                     | -       | Content at the end of every item                         |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Font size and spacing                                    |
| `className`        | `ClassValue`                                    | -       | Root class; replaces `classNames.root` when both are set |
| `classNames`       | `ListUi`                                        | -       | Class for each slot                                      |
| `contentProps`     | `ListContentProps`                              | -       | Props passed to every `ListContent`                      |
| `titleProps`       | `ListTitleProps`                                | -       | Props passed to every `ListTitle`                        |
| `descriptionProps` | `ListDescriptionProps`                          | -       | Props passed to every `ListDescription`                  |

### ListItemUIProps

The type of each entry in `items`. Also accepts native `<li>` attributes, such as `onClick`.

| Prop          | Type                   | Default                     | Description                               |
| ------------- | ---------------------- | --------------------------- | ----------------------------------------- |
| `title`       | `ReactNode`            | -                           | Title                                     |
| `description` | `ReactNode`            | -                           | Description                               |
| `content`     | `ReactNode`            | -                           | Content below the title and description   |
| `divider`     | `ReactNode \| boolean` | `true` except the last item | Divider after the item, or a custom one   |
| `className`   | `ClassValue`           | -                           | Item class, merged with `classNames.item` |

`leading`, `trailing`, `size`, `classNames`, `contentProps`, `titleProps` and `descriptionProps` are also supported, and override the values set on `List`.

### Subcomponents

All subcomponents accept the native attributes of their element, plus `className` and `size`.

| Subcomponent      | Element |
| ----------------- | ------- |
| `ListRoot`        | `<ul>`  |
| `ListItem`        | `<li>`  |
| `ListContent`     | `<div>` |
| `ListTitle`       | `<h3>`  |
| `ListDescription` | `<p>`   |

### classNames slots

| Slot          | Element                                           |
| ------------- | ------------------------------------------------- |
| `root`        | Outermost list                                    |
| `item`        | List item                                         |
| `content`     | Container of the title, description and `content` |
| `title`       | Title                                             |
| `description` | Description                                       |

## Accessibility

- `onClick` on an item does not make it reachable by keyboard. For clickable items, put a link or button in the item, for example in `title`.
- Titles are `<h3>` elements. Use the composed parts if another heading level is needed.
- `description` is rendered in a `<p>`, so do not put block elements in it. Use `content` instead.

## Notes

- Items have no pointer cursor by default. Add `cursor-pointer` to the item class when the whole item is clickable.
- `classNames`, `titleProps` and similar objects on an item replace those on `List` instead of merging with them.
- `className` in `contentProps`, `titleProps` and `descriptionProps` replaces the matching `classNames` entry instead of merging with it.
- Items are keyed by index. If items hold state and can be reordered, use `ListRoot` and `ListItemUI` with your own keys.
- `ConfigProvider` can set `className`, `classNames` and `size` for all `List` components through `list`. This does not affect lists composed from the parts.
