# Avatar

English | [简体中文](./README_zh.md)

Shows a user or object as a circular image, with fallback content when the image is unavailable. Built on [Radix UI Avatar](https://www.radix-ui.com/primitives/docs/components/avatar) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Avatar`**: pass `src`, `alt` and `fallback` and it renders the whole structure. Use this in most cases.
- **`AvatarRoot` / `AvatarImage` / `AvatarFallback` / `AvatarBadge`**: compose the parts yourself when you need full control over the markup.

Use `AvatarGroup` and `AvatarGroupCount` to stack several avatars.

## Usage

```tsx
import { Avatar } from '@skyroc/web-ui';

const Demo = () => (
  <Avatar
    alt="John Doe"
    fallback="JD"
    src="https://github.com/shadcn.png"
  />
);
```

### Sizes

| Size  | Avatar | Badge |
| ----- | ------ | ----- |
| `xs`  | 24px   | 6px   |
| `sm`  | 32px   | 8px   |
| `md`  | 40px   | 10px  |
| `lg`  | 48px   | 12px  |
| `xl`  | 56px   | 14px  |
| `2xl` | 64px   | 16px  |

### Fallback

`fallback` accepts any node, such as initials or an icon. It shows while the image is loading and stays if loading fails or `src` is missing. Set `delayMs` to avoid a flash of fallback content when the image loads quickly.

```tsx
<Avatar
  alt="John Doe"
  delayMs={600}
  fallback={<User className="size-5" />}
  src="https://example.com/avatar.jpg"
/>
```

### Badge

Pass `badge` for a plain dot, or a node to render inside it. SVG icons are hidden at `xs` and `sm`, where the badge is too small. If the badge conveys a status, give it a `role` and `aria-label`.

```tsx
<Avatar
  badge
  alt="John Doe"
  badgeProps={{ 'aria-label': 'Online', className: 'bg-success', role: 'img' }}
  fallback="JD"
  src="https://github.com/shadcn.png"
/>

<Avatar
  alt="John Doe"
  badge={<Check />}
  classNames={{ badge: 'bg-info text-info-foreground' }}
  fallback="JD"
  size="2xl"
  src="https://github.com/shadcn.png"
/>
```

### Group

Set `size` on the group and it applies to every avatar and the count. An avatar's own `size` takes precedence. The group does not limit the number of avatars; work out the count yourself.

```tsx
<AvatarGroup size="lg">
  <Avatar
    alt="Alice"
    fallback="AL"
    src="https://i.pravatar.cc/150?u=alice"
  />
  <Avatar
    alt="Bob"
    fallback="BO"
    src="https://i.pravatar.cc/150?u=bob"
  />
  <AvatarGroupCount>+5</AvatarGroupCount>
</AvatarGroup>
```

To show everyone, make the count a button with `asChild` and use it as a `Popover` trigger. Avatars inside the popover also inherit the group's `size`; set their own `size` to change it.

```tsx
<AvatarGroup>
  {users.slice(0, 4).map(user => (
    <Avatar
      alt={user.name}
      fallback={user.name.slice(0, 2)}
      key={user.name}
      src={user.src}
    />
  ))}

  <Popover
    title="All members"
    trigger={
      <AvatarGroupCount asChild>
        <button
          aria-label={`View all ${users.length} members`}
          type="button"
        >
          +{users.length - 4}
        </button>
      </AvatarGroupCount>
    }
  >
    {/* Full list */}
  </Popover>
</AvatarGroup>
```

### Styling

Each part is rounded separately, so change the radius on all of them.

```tsx
<Avatar
  alt="John Doe"
  classNames={{
    fallback: 'rounded-md bg-primary text-primary-foreground',
    image: 'rounded-md',
    root: 'rounded-md'
  }}
  fallback="JD"
  src="https://github.com/shadcn.png"
/>
```

### Composing the parts

Set `size` on the root; the fallback and badge inherit it.

```tsx
<AvatarRoot size="lg">
  <AvatarImage
    alt="John Doe"
    src="https://github.com/shadcn.png"
  />
  <AvatarFallback delayMs={600}>JD</AvatarFallback>
  <AvatarBadge className="bg-success" />
</AvatarRoot>
```

## API

### Avatar

Also accepts native `img` attributes, which are passed to the image. `className` and `ref` go to the root.

| Prop                    | Type                                                           | Default | Description                                                        |
| ----------------------- | -------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| `src`                   | `string`                                                       | -       | Image URL                                                          |
| `alt`                   | `string`                                                       | -       | Alternative text; also labels the fallback                         |
| `fallback`              | `ReactNode`                                                    | -       | Content shown until the image has loaded                           |
| `delayMs`               | `number`                                                       | -       | Delay before showing the fallback, in milliseconds                 |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                | `'md'`  | Avatar, badge and fallback text size; inherited from `AvatarGroup` |
| `badge`                 | `ReactNode`                                                    | -       | Bottom-right badge; `true` for a dot, or a node inside it          |
| `onLoadingStatusChange` | `(status: 'idle' \| 'loading' \| 'loaded' \| 'error') => void` | -       | Called when the image loading status changes                       |
| `className`             | `ClassValue`                                                   | -       | Root class; replaces `classNames.root` when both are set           |
| `classNames`            | `AvatarUi`                                                     | -       | Class for each slot                                                |
| `rootProps`             | `AvatarRootProps`                                              | -       | Props passed to `AvatarRoot`                                       |
| `fallbackProps`         | `AvatarFallbackProps`                                          | -       | Props passed to `AvatarFallback`                                   |
| `badgeProps`            | `AvatarBadgeProps`                                             | -       | Props passed to `AvatarBadge`                                      |

### Parts

All parts accept `className` and the native attributes of their element. `size` only affects the parts marked below, and is inherited from the enclosing `AvatarRoot` or `AvatarGroup` when omitted.

| Part               | Element | `size` | Description                                                 |
| ------------------ | ------- | ------ | ----------------------------------------------------------- |
| `AvatarRoot`       | `span`  | Yes    | Outer container; sets the avatar size                       |
| `AvatarImage`      | `img`   | No     | Image; also accepts `onLoadingStatusChange`                 |
| `AvatarFallback`   | `span`  | Yes    | Fallback content; also accepts `delayMs`                    |
| `AvatarBadge`      | `span`  | Yes    | Badge in the bottom-right corner                            |
| `AvatarGroup`      | `div`   | Yes    | Stacks avatars with an overlap and a ring around each       |
| `AvatarGroupCount` | `div`   | Yes    | Circle at the end of a group showing how many are not shown |

`AvatarGroupCount` also accepts `asChild` to render as its child element, such as a `button`.

### classNames slots

| Slot       | Element          |
| ---------- | ---------------- |
| `root`     | Outer container  |
| `image`    | Image            |
| `fallback` | Fallback content |
| `badge`    | Badge            |

`AvatarUi` also includes `group` and `groupCount`, but they have no effect on `Avatar`. Set `className` on `AvatarGroup` and `AvatarGroupCount` instead.

## Notes

- A `className` in `rootProps`, `fallbackProps` or `badgeProps` replaces the matching `classNames` entry instead of merging with it.
- The `img` is only rendered once the image has loaded. Until then, `Avatar` gives the fallback `role="img"` and uses `alt` as its label. When composing the parts yourself, add these to `AvatarFallback`.
- Inside an `AvatarGroup` with a `size`, the group's `size` takes precedence over the one from `ConfigProvider`.
- The root does not clip its content, otherwise the badge would be cut off.
