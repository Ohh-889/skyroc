# Layout

English | [简体中文](./README_zh.md)

An application layout with a sidebar, header, tabs, content and footer. The sidebar collapses on desktop and becomes a drawer on small screens. Styled with `tailwind-variants`.

- **`Layout`**: the complete layout. Pass the content of each area as a prop.
- **`LayoutTrigger`**: a button that opens and closes the sidebar.
- **`LayoutRoot`, `LayoutSidebar`, `LayoutRail`, `LayoutMain`, `LayoutHeader`, `LayoutTab`, `LayoutFooter`**: the parts, for a custom structure.

For panels that the user can resize, use [`Resizable`](../resizable). For a panel that opens over the page, use [`Drawer`](../drawer).

## Usage

The sidebar is collapsed by default. Set `defaultOpen` to start with it open. The layout fills the height of its parent, so give the parent a height.

```tsx
import { Layout, LayoutTrigger } from '@skyroc/web-ui';

const Demo = () => (
  <div className="h-screen">
    <Layout
      defaultOpen
      footer={<div className="border-t p-4">Footer</div>}
      sidebar={<nav className="p-2">Menu</nav>}
      header={
        <div className="flex h-12 items-center gap-2 px-4">
          <LayoutTrigger aria-label="Toggle sidebar" />
          Dashboard
        </div>
      }
    >
      <div className="flex-1 p-4">Content</div>
    </Layout>
  </div>
);
```

### Variants

| Variant    | Appearance                                                    |
| ---------- | ------------------------------------------------------------- |
| `sidebar`  | Sidebar next to the content, separated by a border (default)  |
| `floating` | Sidebar as a card with space around it                        |
| `inset`    | Content as a card on a background in the color of the sidebar |

### Collapsing

| Collapsible | When collapsed                                 |
| ----------- | ---------------------------------------------- |
| `offcanvas` | The sidebar slides out of view (default)       |
| `icon`      | The sidebar shrinks to `collapsedSidebarWidth` |

With `icon`, pass a function to `sidebar` and show a compact menu when it is collapsed.

```tsx
<Layout
  collapsible="icon"
  sidebar={({ collapsed }) => (
    <nav className="flex flex-col gap-1 p-2">
      <a
        aria-label="Home"
        className="flex items-center gap-2"
        href="/"
      >
        <Home />
        {collapsed ? null : 'Home'}
      </a>
    </nav>
  )}
>
  Content
</Layout>
```

### Controlled

```tsx
const [open, setOpen] = useState(true);

<Layout
  open={open}
  sidebar={<Menu />}
  onOpenChange={setOpen}
>
  Content
</Layout>;
```

### Custom structure

Compose the parts when `Layout` cannot express the structure. `LayoutSidebar`, `LayoutRail` and `LayoutTrigger` must be inside `LayoutRoot`. Pass the same `variant`, `collapsible` and `side` to each part that accepts them; they are not inherited.

```tsx
<LayoutRoot
  collapsible="icon"
  side="left"
  variant="inset"
>
  <LayoutSidebar
    collapsible="icon"
    variant="inset"
  >
    <Menu />
    <LayoutRail
      collapsible="icon"
      variant="inset"
    />
  </LayoutSidebar>
  <LayoutMain
    collapsible="icon"
    variant="inset"
  >
    <LayoutHeader>
      <LayoutTrigger aria-label="Toggle sidebar" />
    </LayoutHeader>
    Content
  </LayoutMain>
</LayoutRoot>
```

## API

### Layout

| Prop                    | Type                                                              | Default       | Description                                                                     |
| ----------------------- | ----------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| `sidebar`               | `ReactNode \| ((props: LayoutSidebarChildrenProps) => ReactNode)` | -             | Sidebar content. The function receives `collapsed`, `collapsedWidth` and `size` |
| `header`                | `ReactNode`                                                       | -             | Header content                                                                  |
| `tab`                   | `ReactNode`                                                       | -             | Content between the header and the main content                                 |
| `children`              | `ReactNode`                                                       | -             | Main content                                                                    |
| `footer`                | `ReactNode`                                                       | -             | Footer content                                                                  |
| `variant`               | `'sidebar' \| 'floating' \| 'inset'`                              | `'sidebar'`   | Appearance                                                                      |
| `collapsible`           | `'offcanvas' \| 'icon'`                                           | `'offcanvas'` | How the sidebar collapses                                                       |
| `side`                  | `'left' \| 'right'`                                               | `'left'`      | Side of the sidebar                                                             |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                   | `'md'`        | Text size and spacing; also scales the sidebar widths                           |
| `open`                  | `boolean`                                                         | -             | Whether the sidebar is open, when controlled                                    |
| `defaultOpen`           | `boolean`                                                         | `false`       | Whether the sidebar is open at first, when uncontrolled                         |
| `onOpenChange`          | `(open: boolean) => void`                                         | -             | Called when the sidebar opens or closes on desktop                              |
| `sidebarWidth`          | `number`                                                          | `240`         | Sidebar width in px at size `md`                                                |
| `collapsedSidebarWidth` | `number`                                                          | `50`          | Collapsed width in px at size `md`, for `icon`                                  |
| `ui`                    | `LayoutUi`                                                        | -             | Classes of each part, see below                                                 |

### ui slots

| Slot                | Element                                            |
| ------------------- | -------------------------------------------------- |
| `root`              | Outer container                                    |
| `sidebarRoot`       | Sidebar container on desktop                       |
| `sidebarGapHandler` | Placeholder that reserves the width of the sidebar |
| `sidebarWrapper`    | Positioned box that slides or shrinks              |
| `sidebar`           | Box that holds the sidebar content on desktop      |
| `mobileRoot`        | Drawer on small screens                            |
| `rail`              | Strip on the edge of the sidebar that toggles it   |
| `main`              | Container of the header, tabs, content and footer  |
| `header`            | Header                                             |
| `tab`               | Tab area                                           |
| `footer`            | Footer                                             |

### LayoutTrigger

Also accepts the props of `ButtonIcon`, except `color`. `size` is the size of the button.

### LayoutRoot

Accepts the props of `Layout` that control the sidebar, and `className`. `children` can be a function that receives `open`.

## Accessibility

- `LayoutTrigger` has no name. Always add an `aria-label`.
- The strip on the edge of the sidebar only works with a mouse, so provide a `LayoutTrigger` as well.
- The content area is a `<main>` element. Do not put another `<main>` inside it.
- Put the menu in a `<nav>`; the sidebar itself has no role.

## Notes

- `onClick` on `LayoutTrigger` is ignored. Use `onOpenChange` on `Layout` to react to the change.
- On screens up to 768px wide, the sidebar is a drawer with its own state. `open`, `defaultOpen` and `onOpenChange` do not affect it, and it does not close when a menu link is clicked.
- In the drawer, the function passed to `sidebar` still receives the desktop state, so `collapsed` can be `true` although there is room for the full menu.
- `ui.mobile`, `ui.mobileOverlay` and `ui.trigger` have no effect. Use `ui.mobileRoot` for the drawer, and `className` for `LayoutTrigger`.
- `Layout` has no `className`. Use `ui.root`.
- `ConfigProvider` can set `collapsible`, `side`, `size`, `ui` and `variant` for all layouts through `layout`.
