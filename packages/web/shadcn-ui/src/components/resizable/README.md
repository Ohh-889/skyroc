# Resizable

English | [简体中文](./README_zh.md)

Panels whose sizes can be changed by dragging the handle between them, for split layouts such as a sidebar next to a main area. Built on [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) v4, and styled with `tailwind-variants`.

For a section that only opens and closes, use [`Collapsible`](../collapsible).

## Usage

```tsx
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@skyroc/web-ui';

const Demo = () => (
  <div className="h-60 rounded-lg border">
    <ResizablePanelGroup>
      <ResizablePanel
        defaultSize="30%"
        minSize="20%"
      >
        Sidebar
      </ResizablePanel>
      <ResizableHandle
        withHandle
        aria-label="Resize sidebar"
      />
      <ResizablePanel minSize="30%">Main</ResizablePanel>
    </ResizablePanelGroup>
  </div>
);
```

The group fills its parent, so set the height on the parent. Panels and handles must be direct children of the group.

### Size units

This applies to `defaultSize`, `minSize`, `maxSize` and `collapsedSize`. **A number is in pixels**; use a string for a percentage.

| Value              | Meaning                  |
| ------------------ | ------------------------ |
| `200`, `"200px"`   | 200 pixels               |
| `"50%"`, `"50"`    | 50% of the group         |
| `"10rem"`, `"2em"` | Relative to font size    |
| `"50vh"`, `"50vw"` | Relative to the viewport |

### Vertical

```tsx
<ResizablePanelGroup orientation="vertical">
  <ResizablePanel defaultSize="25%">Header</ResizablePanel>
  <ResizableHandle aria-label="Resize header" />
  <ResizablePanel>Content</ResizablePanel>
</ResizablePanelGroup>
```

### Nested groups

Place a group inside a panel to split it again.

```tsx
<ResizablePanelGroup>
  <ResizablePanel>One</ResizablePanel>
  <ResizableHandle aria-label="Resize columns" />
  <ResizablePanel>
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel>Two</ResizablePanel>
      <ResizableHandle aria-label="Resize rows" />
      <ResizablePanel>Three</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>
```

### Collapsible panel

A `collapsible` panel collapses to `collapsedSize` when it is dragged below `minSize`.

```tsx
<ResizablePanel
  collapsible
  collapsedSize={48}
  defaultSize="30%"
  minSize={160}
>
  Sidebar
</ResizablePanel>
```

### Custom icon

`withHandle` shows a grip icon on the handle. To replace it, pass a single React element as `children`. Without `withHandle`, `children` is not rendered.

```tsx
<ResizableHandle
  withHandle
  aria-label="Resize sidebar"
>
  <CircleDashed />
</ResizableHandle>
```

### Remembering the layout

Save the layout in `onLayoutChanged` and pass it back as `defaultLayout`. Give each panel a fixed `id`, because the layout is stored by panel `id`.

```tsx
const [defaultLayout] = useState(() => {
  const saved = localStorage.getItem('layout');

  return saved ? JSON.parse(saved) : undefined;
});

<ResizablePanelGroup
  defaultLayout={defaultLayout}
  onLayoutChanged={layout => localStorage.setItem('layout', JSON.stringify(layout))}
>
  <ResizablePanel id="sidebar">Sidebar</ResizablePanel>
  <ResizableHandle aria-label="Resize sidebar" />
  <ResizablePanel id="main">Main</ResizablePanel>
</ResizablePanelGroup>;
```

This example reads `localStorage` while rendering, so it only works in client-rendered apps.

### Sizes

`size` on the group sets the text size; on the handle it sets the size of the box around the icon. They are independent, so set both to keep them consistent.

| Size  | Group text | Handle box |
| ----- | ---------- | ---------- |
| `xs`  | 10px       | 8 × 10.5px |
| `sm`  | 12px       | 10 × 13px  |
| `md`  | 14px       | 12 × 16px  |
| `lg`  | 16px       | 14 × 18px  |
| `xl`  | 18px       | 16 × 21px  |
| `2xl` | 20px       | 18 × 24px  |

### Styling

Use the `data-separator` attribute to style the handle by state: `inactive`, `hover`, `active`, `focus` or `disabled`.

```tsx
<ResizableHandle
  withHandle
  aria-label="Resize sidebar"
  className="data-[separator=active]:bg-primary data-[separator=hover]:bg-primary"
  classNames={{ handleIconRoot: 'bg-background' }}
/>
```

## API

### ResizablePanelGroup

Also accepts native `<div>` attributes.

| Prop              | Type                                            | Default        | Description                                                            |
| ----------------- | ----------------------------------------------- | -------------- | ---------------------------------------------------------------------- |
| `orientation`     | `'horizontal' \| 'vertical'`                    | `'horizontal'` | Direction in which the panels are arranged                             |
| `defaultLayout`   | `Record<string, number>`                        | -              | Initial layout: panel `id` to percentage                               |
| `onLayoutChange`  | `(layout: Record<string, number>) => void`      | -              | Called continuously while dragging                                     |
| `onLayoutChanged` | `(layout: Record<string, number>) => void`      | -              | Called after a change, when the pointer is released; use it for saving |
| `disabled`        | `boolean`                                       | `false`        | Disable resizing                                                       |
| `disableCursor`   | `boolean`                                       | `false`        | Do not change the cursor while resizing                                |
| `groupRef`        | `Ref<GroupImperativeHandle>`                    | -              | Methods `getLayout` and `setLayout`                                    |
| `elementRef`      | `Ref<HTMLDivElement>`                           | -              | Ref to the root element                                                |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | Text size                                                              |
| `className`       | `ClassValue`                                    | -              | Root class                                                             |

### ResizablePanel

The `Panel` of `react-resizable-panels`, unchanged. Also accepts native `<div>` attributes.

| Prop                  | Type                                                | Default                    | Description                                                            |
| --------------------- | --------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------- |
| `defaultSize`         | `number \| string`                                  | -                          | Initial size; space is divided automatically when not set              |
| `minSize`             | `number \| string`                                  | `'0%'`                     | Minimum size                                                           |
| `maxSize`             | `number \| string`                                  | `'100%'`                   | Maximum size                                                           |
| `collapsible`         | `boolean`                                           | `false`                    | Collapse when dragged below `minSize`                                  |
| `collapsedSize`       | `number \| string`                                  | `'0%'`                     | Size when collapsed                                                    |
| `disabled`            | `boolean`                                           | `false`                    | Keep the panel from being resized, including by other panels           |
| `groupResizeBehavior` | `'preserve-relative-size' \| 'preserve-pixel-size'` | `'preserve-relative-size'` | Keep the percentage or the pixel size when the group itself is resized |
| `onResize`            | `(size, id, prevSize) => void`                      | -                          | Called when the size changes; sizes have `asPercentage` and `inPixels` |
| `panelRef`            | `Ref<PanelImperativeHandle>`                        | -                          | Methods `collapse`, `expand`, `isCollapsed`, `getSize` and `resize`    |
| `elementRef`          | `Ref<HTMLDivElement>`                               | -                          | Ref to the root element                                                |
| `id`                  | `string \| number`                                  | -                          | Identifies the panel in the layout                                     |
| `className`           | `string`                                            | -                          | Class of the inner element that wraps the content                      |

### ResizableHandle

Also accepts native `<div>` attributes, except `role` and `tabIndex`.

| Prop                 | Type                                                          | Default            | Description                                                           |
| -------------------- | ------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------- |
| `withHandle`         | `boolean`                                                     | `false`            | Show an icon on the handle                                            |
| `children`           | `ReactNode`                                                   | `<GripVertical />` | Custom icon; must be a single React element                           |
| `disabled`           | `boolean`                                                     | `false`            | Disable this handle; the panels can still be resized by other handles |
| `disableDoubleClick` | `boolean`                                                     | `false`            | Do not reset the panel to `defaultSize` on double-click               |
| `elementRef`         | `Ref<HTMLDivElement>`                                         | -                  | Ref to the root element                                               |
| `size`               | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`               | `'md'`             | Size of the box around the icon                                       |
| `className`          | `ClassValue`                                                  | -                  | Handle class                                                          |
| `classNames`         | `Pick<ResizableClassNames, 'handleIcon' \| 'handleIconRoot'>` | -                  | Class for each slot                                                   |

### classNames slots

| Slot             | Element             |
| ---------------- | ------------------- |
| `handleIconRoot` | Box around the icon |
| `handleIcon`     | Icon                |

## Accessibility

- The handle has the `separator` role and can be focused. Give each one an `aria-label`.

| Key                        | Action                                                               |
| -------------------------- | -------------------------------------------------------------------- |
| `ArrowLeft` / `ArrowRight` | Resize a horizontal group by 5%                                      |
| `ArrowUp` / `ArrowDown`    | Resize a vertical group by 5%                                        |
| `Home` / `End`             | Make the panel before the handle as small or as large as possible    |
| `Enter`                    | Collapse or expand the panel before the handle, if it is collapsible |
| `F6` / `Shift + F6`        | Move focus to the next or previous handle in the group               |

## Notes

- Height and width classes on the group have no effect, because the library sets both to `100%` inline. Size the parent, or use `style`.
- The hooks and types of `react-resizable-panels`, such as `usePanelRef` and `PanelImperativeHandle`, are not re-exported. Install the package to import them.
