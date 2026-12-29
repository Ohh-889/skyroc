# List

English | [简体中文](./README_zh.md)

Displays a vertical list of items, each with a title, a description, and content on either side. Styled with `tailwind-variants`.

There are two ways to use it:

- **`List`**: pass `items`, and the full structure is rendered for you. Suitable for most cases.
- **`ListRoot` / `ListItem` / `ListMedia` / `ListContent` / `ListTitle` / `ListDescription` / `ListActions` / `ListHeader` / `ListFooter`**: compose the parts yourself when you need full control over the structure.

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

### Variants

`variant` adds padding, rounded corners, and hover and focus styles for links and buttons. `plain` has no border or background, `outline` has a border, and `muted` has a subtle background. Without `variant`, items are layout only.

```tsx
<List
  items={items}
  variant="outline"
/>
```

Dividers are not added automatically after `outline` and `muted` items. Set `divider` on an item to show one.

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

### Links and standalone items

Set `asChild` on `ListItem` to make the whole item a link. Inside `ListRoot`, wrap it in an `<li>` to keep the list valid.

```tsx
<ListRoot>
  <li>
    <ListItem
      asChild
      variant="outline"
    >
      <a href="/settings">
        <ListMedia variant="icon">
          <Settings />
        </ListMedia>
        <ListContent>
          <ListTitle>Settings</ListTitle>
          <ListDescription>Manage your account settings.</ListDescription>
        </ListContent>
        <ListActions>
          <ChevronRight />
        </ListActions>
      </a>
    </ListItem>
  </li>
</ListRoot>
```

To use an item outside a list, set `asChild` and pass a `<div>` or `<a>`. Set `variant` as well, because it also provides the font size normally set by `ListRoot`.

### Media, header and footer

`ListMedia` holds an icon, avatar or image. `variant="icon"` adds a bordered box, and `variant="image"` crops the image to a square. `ListHeader` and `ListFooter` take a full row above and below the content, and require `variant` on the item.

```tsx
<ListItem variant="outline">
  <ListHeader>...</ListHeader>
  <ListMedia variant="image">
    <img
      alt=""
      src="/cover.png"
    />
  </ListMedia>
  <ListContent>...</ListContent>
  <ListFooter>...</ListFooter>
</ListItem>
```

### ListItemUI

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
| `variant`          | `'plain' \| 'outline' \| 'muted'`               | -       | Visual style of every item                               |
| `className`        | `ClassValue`                                    | -       | Root class; replaces `classNames.root` when both are set |
| `classNames`       | `ListUi`                                        | -       | Class for each slot                                      |
| `contentProps`     | `ListContentProps`                              | -       | Props passed to every `ListContent`                      |
| `titleProps`       | `ListTitleProps`                                | -       | Props passed to every `ListTitle`                        |
| `descriptionProps` | `ListDescriptionProps`                          | -       | Props passed to every `ListDescription`                  |

### ListItemUIProps

The type of each entry in `items`. Also accepts native `<li>` attributes, such as `onClick`.

| Prop          | Type                   | Default                                                   | Description                               |
| ------------- | ---------------------- | --------------------------------------------------------- | ----------------------------------------- |
| `title`       | `ReactNode`            | -                                                         | Title                                     |
| `description` | `ReactNode`            | -                                                         | Description                               |
| `content`     | `ReactNode`            | -                                                         | Content below the title and description   |
| `divider`     | `ReactNode \| boolean` | `true` except the last item and `outline` / `muted` items | Divider after the item, or a custom one   |
| `className`   | `ClassValue`           | -                                                         | Item class, merged with `classNames.item` |

`leading`, `trailing`, `size`, `variant`, `classNames`, `contentProps`, `titleProps` and `descriptionProps` are also supported, and override the values set on `List`.

### Subcomponents

All subcomponents accept the native attributes of their element, plus `className`. All except `ListActions`, `ListHeader` and `ListFooter` accept `size`.

| Subcomponent      | Element |
| ----------------- | ------- |
| `ListRoot`        | `<ul>`  |
| `ListItem`        | `<li>`  |
| `ListContent`     | `<div>` |
| `ListTitle`       | `<h3>`  |
| `ListDescription` | `<p>`   |
| `ListMedia`       | `<div>` |
| `ListActions`     | `<div>` |
| `ListHeader`      | `<div>` |
| `ListFooter`      | `<div>` |

| Prop      | Subcomponent                               | Type                              | Description                        |
| --------- | ------------------------------------------ | --------------------------------- | ---------------------------------- |
| `asChild` | `ListItem`, `ListTitle`, `ListDescription` | `boolean`                         | Render as the child element        |
| `variant` | `ListItem`                                 | `'plain' \| 'outline' \| 'muted'` | Visual style                       |
| `variant` | `ListMedia`                                | `'icon' \| 'image'`               | Kind of media, unstyled by default |

### classNames slots

| Slot          | Element                                           |
| ------------- | ------------------------------------------------- |
| `root`        | Outermost list                                    |
| `item`        | List item                                         |
| `content`     | Container of the title, description and `content` |
| `title`       | Title                                             |
| `description` | Description                                       |

## Accessibility

- `onClick` on an item does not make it reachable by keyboard. For clickable items, put a link or button in the item, for example in `title`, or make the whole item a link with `asChild`.
- Do not put other buttons or links in an item that is itself a link.
- Titles are `<h3>` elements. Set `asChild` on `ListTitle` and pass another element if another heading level is needed.
- `description` is rendered in a `<p>`, so do not put block elements in it. Use `content` instead.

## Notes

- Items have no pointer cursor by default. Add `cursor-pointer` to the item class when the whole item is clickable.
- `classNames`, `titleProps` and similar objects on an item replace those on `List` instead of merging with them.
- `className` in `contentProps`, `titleProps` and `descriptionProps` replaces the matching `classNames` entry instead of merging with it.
- Items are keyed by index. If items hold state and can be reordered, use `ListRoot` and `ListItemUI` with your own keys.
- `ConfigProvider` can set `className`, `classNames`, `size` and `variant` for all `List` components through `list`. This does not affect lists composed from the parts.
