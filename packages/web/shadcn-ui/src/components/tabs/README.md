# Tabs

English | [简体中文](./README_zh.md)

Switches between content panels in the same area, such as the sections of a settings page. Built on [Radix UI Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) and styled with `tailwind-variants`.

- **`Tabs`**: renders the tabs and panels from `items`, enough for most cases.
- **`TabsRoot` / `TabsList` / `TabsTrigger` / `TabsContent`**: compose the parts yourself when you need full control over the structure.

To pick an option without showing a panel, use [`Segment`](../segment). For sections that can be open at the same time, use [`Accordion`](../accordion).

## Usage

```tsx
import { Tabs } from '@skyroc/web-ui';

const items = [
  { children: 'Account settings', label: 'Account', value: 'account' },
  { children: 'Security settings', label: 'Security', value: 'security' },
  { children: 'Billing settings', disabled: true, label: 'Billing', value: 'billing' }
];

const Demo = () => (
  <Tabs
    defaultValue="account"
    items={items}
    listProps={{ 'aria-label': 'Settings' }}
  />
);
```

Set `defaultValue` or `value`. Without either, no tab is selected and no panel is shown.

### Controlled

```tsx
const [tab, setTab] = useState('account');

<Tabs
  items={items}
  value={tab}
  onValueChange={setTab}
/>;
```

### Types

`pill` puts the selected tab on a raised background. `line` marks it with a line, and makes its text bold in the primary color.

```tsx
<Tabs
  defaultValue="account"
  items={items}
  type="line"
/>
```

### Shape

`shape` sets the corners of the `pill` type.

```tsx
<Tabs
  defaultValue="account"
  items={items}
  shape="rounded"
/>
```

### Full width

The tab list is as wide as its tabs by default. With `fill="full"` it fills the container, and the tabs share the space.

```tsx
<Tabs
  defaultValue="account"
  fill="full"
  items={items}
/>
```

### Vertical

The tab list moves to the side of the panel, and the tabs are aligned to the start.

```tsx
<Tabs
  defaultValue="account"
  items={items}
  orientation="vertical"
/>
```

### Icons

`label` accepts any content. Icons follow `size` unless they have their own `size-*` class. Give an icon-only tab a text for screen readers.

```tsx
<Tabs
  defaultValue="account"
  items={[
    {
      children: 'Account settings',
      label: (
        <>
          <User />
          Account
        </>
      ),
      value: 'account'
    },
    {
      children: 'Security settings',
      label: (
        <>
          <Lock />
          <span className="sr-only">Security</span>
        </>
      ),
      value: 'security'
    }
  ]}
/>
```

### Custom rendering

`renderTrigger` and `renderContent` replace the content of every tab and panel. Both receive the item and whether it is selected.

```tsx
<Tabs
  defaultValue="account"
  items={items}
  renderContent={({ item }) => <div className="p-4">{item.children}</div>}
  renderTrigger={({ active, item }) => (
    <>
      {item.label}
      {active ? <span className="size-1.5 rounded-full bg-primary" /> : null}
    </>
  )}
/>
```

### Keep panels mounted

By default, only the selected panel is mounted, so the state inside a panel is lost when the user switches away. With `forceMountContent`, all panels stay mounted and the inactive ones are hidden.

```tsx
<Tabs
  forceMountContent
  defaultValue="account"
  items={items}
/>
```

### Disabled

Set `disabled` on `Tabs` to disable all tabs, or on an item to disable only that one.

```tsx
<Tabs
  disabled
  defaultValue="account"
  items={items}
/>
```

### Sizes

`size` changes the text, icons and spacing.

| Size  | Text | Icon |
| ----- | ---- | ---- |
| `xs`  | 10px | 12px |
| `sm`  | 12px | 14px |
| `md`  | 14px | 16px |
| `lg`  | 16px | 18px |
| `xl`  | 18px | 20px |
| `2xl` | 20px | 24px |

### Styling

`className` applies to the root. Use `classNames` for the other parts.

```tsx
<Tabs
  className="w-80"
  classNames={{
    content: 'rounded-md border border-border p-4',
    indicator: 'bg-primary',
    trigger: 'data-[state=active]:text-primary-foreground'
  }}
  defaultValue="account"
  items={items}
/>
```

### Compose the parts

`size`, `type`, `orientation` and `enableIndicator` are not shared between the parts, so pass them to each part that accepts them.

```tsx
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '@skyroc/web-ui';

<TabsRoot
  defaultValue="account"
  orientation="vertical"
  size="lg"
>
  <TabsList
    aria-label="Settings"
    orientation="vertical"
    size="lg"
    type="line"
  >
    <TabsTrigger
      size="lg"
      type="line"
      value="account"
    >
      Account
    </TabsTrigger>
    <TabsTrigger
      size="lg"
      type="line"
      value="security"
    >
      Security
    </TabsTrigger>
  </TabsList>
  <TabsContent
    orientation="vertical"
    size="lg"
    value="account"
  >
    Account settings
  </TabsContent>
  <TabsContent
    orientation="vertical"
    size="lg"
    value="security"
  >
    Security settings
  </TabsContent>
</TabsRoot>;
```

## API

### Tabs

Also accepts native `div` attributes. They are passed to the root, and so is `ref`.

| Prop                | Type                                                              | Default        | Description                                                      |
| ------------------- | ----------------------------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| `items`             | `TabsOptionData[]`                                                | -              | Required. Tabs and their panels                                  |
| `value`             | `string`                                                          | -              | Selected tab (controlled)                                        |
| `defaultValue`      | `string`                                                          | -              | Initially selected tab (uncontrolled)                            |
| `onValueChange`     | `(value: string) => void`                                         | -              | Called when the selection changes                                |
| `disabled`          | `boolean`                                                         | `false`        | Disable all tabs                                                 |
| `type`              | `'pill' \| 'line'`                                                | `'pill'`       | Style of the selected tab                                        |
| `shape`             | `'square' \| 'rounded'`                                           | `'square'`     | Corners of the tab list and indicator                            |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                   | `'md'`         | Text, icons and spacing                                          |
| `fill`              | `'auto' \| 'full'`                                                | `'auto'`       | Fit the tabs or fill the container                               |
| `orientation`       | `'horizontal' \| 'vertical'`                                      | `'horizontal'` | Layout direction                                                 |
| `enableIndicator`   | `boolean`                                                         | `true`         | Slide the indicator between tabs; when `false`, it does not move |
| `forceMountContent` | `true`                                                            | -              | Keep inactive panels mounted but hidden                          |
| `renderTrigger`     | `(props: { active: boolean; item: TabsOptionData }) => ReactNode` | -              | Render the content of each tab; `label` is used by default       |
| `renderContent`     | `(props: { active: boolean; item: TabsOptionData }) => ReactNode` | -              | Render the content of each panel; `children` is used by default  |
| `activationMode`    | `'automatic' \| 'manual'`                                         | `'automatic'`  | Select with the arrow keys, or only with `Enter` or `Space`      |
| `loop`              | `boolean`                                                         | `true`         | Whether the focus wraps around at the ends                       |
| `dir`               | `'ltr' \| 'rtl'`                                                  | Inherited      | Reading direction                                                |
| `className`         | `ClassValue`                                                      | -              | Root class; wins over `classNames.root` when the two conflict    |
| `classNames`        | `TabsUi`                                                          | -              | Class for each slot                                              |
| `listProps`         | `TabsListProps`                                                   | -              | Props passed to `TabsList`                                       |
| `triggerProps`      | `Partial<TabsTriggerProps>`                                       | -              | Props passed to every `TabsTrigger`                              |
| `contentProps`      | `Partial<TabsContentProps>`                                       | -              | Props passed to every `TabsContent`                              |

### TabsOptionData

| Field      | Type        | Default | Description                       |
| ---------- | ----------- | ------- | --------------------------------- |
| `value`    | `string`    | -       | Required. Unique, non-empty value |
| `label`    | `ReactNode` | -       | Required. Content of the tab      |
| `children` | `ReactNode` | -       | Required. Content of the panel    |
| `disabled` | `boolean`   | `false` | Disable the tab                   |

### Subcomponents

Each one also accepts the props of the matching Radix part.

| Subcomponent  | Description                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| `TabsRoot`    | Root; accepts `fill`, `orientation`, `size` and `className`                                               |
| `TabsList`    | Tab list; accepts `type`, `shape`, `size`, `orientation`, `enableIndicator`, `className` and `classNames` |
| `TabsTrigger` | Tab; accepts `type`, `size`, `enableIndicator` and `className`                                            |
| `TabsContent` | Panel; accepts `orientation`, `size` and `className`                                                      |

`classNames` on `TabsList` only has the `indicatorRoot` and `indicator` slots.

### classNames slots

| Slot            | Element                                               |
| --------------- | ----------------------------------------------------- |
| `root`          | Root container                                        |
| `list`          | Tab list                                              |
| `trigger`       | Each tab                                              |
| `content`       | Each panel                                            |
| `indicatorRoot` | Box that moves to the selected tab and takes its size |
| `indicator`     | Visible background or line inside `indicatorRoot`     |

## Accessibility

- The list, tabs and panels have the `tablist`, `tab` and `tabpanel` roles, and each panel is named by its tab. Name the list with `listProps={{ 'aria-label': '...' }}`; set on `Tabs`, it goes to the root and does not name the list.
- The tab list is a single tab stop. Disabled tabs are skipped.
- Moving the focus also selects the tab. If showing a panel is slow, for example because it loads data, set `activationMode="manual"`.

| Key                        | Action                                    |
| -------------------------- | ----------------------------------------- |
| `ArrowRight` / `ArrowLeft` | Next / previous tab, in a horizontal list |
| `ArrowDown` / `ArrowUp`    | Next / previous tab, in a vertical list   |
| `Home` / `End`             | First / last tab                          |
| `Enter` / `Space`          | Select the focused tab                    |

## Notes

- A `className` in `listProps`, `triggerProps` or `contentProps` replaces the matching `classNames` slot.
- `disabled` in `triggerProps` overrides `disabled` on `Tabs` and on every item.
- With `enableIndicator={false}`, each tab draws its own selected style, so the `indicatorRoot` and `indicator` slots and the `shape` of the selected background have no effect. When composing the parts, set it on both `TabsList` and `TabsTrigger`.
- In right-to-left layouts, the tabs start from the right and `ArrowLeft` / `ArrowRight` are swapped. The direction comes from `dir`, or `direction` on `ConfigProvider`.
- `ConfigProvider` can set `classNames`, `enableIndicator`, `orientation` and `size` for all tabs through `tabs`.
