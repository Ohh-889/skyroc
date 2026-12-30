# Tabs 标签页

[English](./README.md) | 简体中文

在同一区域内切换多个内容面板，如设置页的各个分区。基于 [Radix UI Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) 封装，使用 `tailwind-variants` 管理样式。

- **`Tabs`**：根据 `items` 渲染标签和面板，满足大多数场景。
- **`TabsRoot` / `TabsList` / `TabsTrigger` / `TabsContent`**：需要完全控制结构时，自行组合。

只切换选项、不展示面板时，请使用 [`Segment`](../segment/README_zh.md)；多个区块需要同时展开时，请使用 [`Accordion`](../accordion/README_zh.md)。

## 使用

```tsx
import { Tabs } from '@skyroc/web-ui';

const items = [
  { children: '账号设置', label: '账号', value: 'account' },
  { children: '安全设置', label: '安全', value: 'security' },
  { children: '账单设置', disabled: true, label: '账单', value: 'billing' }
];

const Demo = () => (
  <Tabs
    defaultValue="account"
    items={items}
    listProps={{ 'aria-label': '设置' }}
  />
);
```

请设置 `defaultValue` 或 `value`。两者都没有时，不会选中任何标签，也不显示面板。

### 受控

```tsx
const [tab, setTab] = useState('account');

<Tabs
  items={items}
  value={tab}
  onValueChange={setTab}
/>;
```

### 样式类型

`pill` 用凸起的背景标示选中的标签；`line` 用线条标示，并将文字加粗、显示为主色。

```tsx
<Tabs
  defaultValue="account"
  items={items}
  type="line"
/>
```

### 形状

`shape` 设置 `pill` 类型的圆角。

```tsx
<Tabs
  defaultValue="account"
  items={items}
  shape="rounded"
/>
```

### 撑满宽度

标签列表默认与标签等宽。设置 `fill="full"` 后会撑满容器，由各标签平分空间。

```tsx
<Tabs
  defaultValue="account"
  fill="full"
  items={items}
/>
```

### 纵向排列

标签列表移到面板侧边，标签内容靠起始侧对齐。

```tsx
<Tabs
  defaultValue="account"
  items={items}
  orientation="vertical"
/>
```

### 图标

`label` 可以是任意内容。图标尺寸跟随 `size`，自带 `size-*` class 时除外。只有图标的标签，请为屏幕阅读器补充文字。

```tsx
<Tabs
  defaultValue="account"
  items={[
    {
      children: '账号设置',
      label: (
        <>
          <User />
          账号
        </>
      ),
      value: 'account'
    },
    {
      children: '安全设置',
      label: (
        <>
          <Lock />
          <span className="sr-only">安全</span>
        </>
      ),
      value: 'security'
    }
  ]}
/>
```

### 自定义渲染

`renderTrigger` 和 `renderContent` 分别替换每个标签和面板的内容，参数为当前项及其是否选中。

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

### 保留面板状态

默认只挂载选中的面板，切换后原面板内的状态会丢失。设置 `forceMountContent` 后，所有面板都保持挂载，未选中的会隐藏。

```tsx
<Tabs
  forceMountContent
  defaultValue="account"
  items={items}
/>
```

### 禁用

在 `Tabs` 上设置 `disabled` 会禁用所有标签，在单项上设置则只禁用该项。

```tsx
<Tabs
  disabled
  defaultValue="account"
  items={items}
/>
```

### 尺寸

`size` 调整文字、图标和间距。

| 尺寸  | 文字 | 图标 |
| ----- | ---- | ---- |
| `xs`  | 10px | 12px |
| `sm`  | 12px | 14px |
| `md`  | 14px | 16px |
| `lg`  | 16px | 18px |
| `xl`  | 18px | 20px |
| `2xl` | 20px | 24px |

### 自定义样式

`className` 作用于根元素，其他部分使用 `classNames`。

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

### 自行组合

`size`、`type`、`orientation` 和 `enableIndicator` 不会在子组件之间共享，需要传给每个支持它们的子组件。

```tsx
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '@skyroc/web-ui';

<TabsRoot
  defaultValue="account"
  orientation="vertical"
  size="lg"
>
  <TabsList
    aria-label="设置"
    orientation="vertical"
    size="lg"
    type="line"
  >
    <TabsTrigger
      size="lg"
      type="line"
      value="account"
    >
      账号
    </TabsTrigger>
    <TabsTrigger
      size="lg"
      type="line"
      value="security"
    >
      安全
    </TabsTrigger>
  </TabsList>
  <TabsContent
    orientation="vertical"
    size="lg"
    value="account"
  >
    账号设置
  </TabsContent>
  <TabsContent
    orientation="vertical"
    size="lg"
    value="security"
  >
    安全设置
  </TabsContent>
</TabsRoot>;
```

## API

### Tabs

同时支持原生 `div` 的属性，这些属性和 `ref` 都会传给根元素。

| 属性                | 类型                                                              | 默认值         | 说明                                              |
| ------------------- | ----------------------------------------------------------------- | -------------- | ------------------------------------------------- |
| `items`             | `TabsOptionData[]`                                                | -              | 必填，标签及其面板                                |
| `value`             | `string`                                                          | -              | 选中的标签（受控）                                |
| `defaultValue`      | `string`                                                          | -              | 初始选中的标签（非受控）                          |
| `onValueChange`     | `(value: string) => void`                                         | -              | 选中项变化时触发                                  |
| `disabled`          | `boolean`                                                         | `false`        | 是否禁用所有标签                                  |
| `type`              | `'pill' \| 'line'`                                                | `'pill'`       | 选中标签的样式                                    |
| `shape`             | `'square' \| 'rounded'`                                           | `'square'`     | 标签列表和指示器的圆角                            |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                   | `'md'`         | 文字、图标和间距                                  |
| `fill`              | `'auto' \| 'full'`                                                | `'auto'`       | 适应标签宽度或撑满容器                            |
| `orientation`       | `'horizontal' \| 'vertical'`                                      | `'horizontal'` | 排列方向                                          |
| `enableIndicator`   | `boolean`                                                         | `true`         | 指示器是否在标签间滑动，为 `false` 时没有滑动效果 |
| `forceMountContent` | `true`                                                            | -              | 保持未选中的面板挂载，但将其隐藏                  |
| `renderTrigger`     | `(props: { active: boolean; item: TabsOptionData }) => ReactNode` | -              | 自定义标签内容，默认显示 `label`                  |
| `renderContent`     | `(props: { active: boolean; item: TabsOptionData }) => ReactNode` | -              | 自定义面板内容，默认显示 `children`               |
| `activationMode`    | `'automatic' \| 'manual'`                                         | `'automatic'`  | 用方向键直接选中，或仅用 `Enter`、`Space` 选中    |
| `loop`              | `boolean`                                                         | `true`         | 焦点到达两端后是否循环                            |
| `dir`               | `'ltr' \| 'rtl'`                                                  | 继承           | 阅读方向                                          |
| `className`         | `ClassValue`                                                      | -              | 根元素 class，与 `classNames.root` 冲突时以此为准 |
| `classNames`        | `TabsUi`                                                          | -              | 各 slot 的 class                                  |
| `listProps`         | `TabsListProps`                                                   | -              | 传给 `TabsList` 的属性                            |
| `triggerProps`      | `Partial<TabsTriggerProps>`                                       | -              | 传给每个 `TabsTrigger` 的属性                     |
| `contentProps`      | `Partial<TabsContentProps>`                                       | -              | 传给每个 `TabsContent` 的属性                     |

### TabsOptionData

| 字段       | 类型        | 默认值  | 说明                       |
| ---------- | ----------- | ------- | -------------------------- |
| `value`    | `string`    | -       | 必填，唯一且不能为空字符串 |
| `label`    | `ReactNode` | -       | 必填，标签内容             |
| `children` | `ReactNode` | -       | 必填，面板内容             |
| `disabled` | `boolean`   | `false` | 是否禁用                   |

### 子组件

同时支持对应 Radix 组件的属性。

| 子组件        | 说明                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| `TabsRoot`    | 根元素，支持 `fill`、`orientation`、`size` 和 `className`                                             |
| `TabsList`    | 标签列表，支持 `type`、`shape`、`size`、`orientation`、`enableIndicator`、`className` 和 `classNames` |
| `TabsTrigger` | 标签，支持 `type`、`size`、`enableIndicator` 和 `className`                                           |
| `TabsContent` | 面板，支持 `orientation`、`size` 和 `className`                                                       |

`TabsList` 的 `classNames` 只有 `indicatorRoot` 和 `indicator` 两个 slot。

### classNames 插槽

| Slot            | 对应元素                           |
| --------------- | ---------------------------------- |
| `root`          | 根元素                             |
| `list`          | 标签列表                           |
| `trigger`       | 每个标签                           |
| `content`       | 每个面板                           |
| `indicatorRoot` | 移动到选中标签处、与其等大的容器   |
| `indicator`     | `indicatorRoot` 内可见的背景或线条 |

## 无障碍

- 标签列表、标签和面板的角色分别为 `tablist`、`tab` 和 `tabpanel`，面板以对应的标签命名。请用 `listProps={{ 'aria-label': '...' }}` 设置列表名称；直接写在 `Tabs` 上会传给根元素，不能为列表命名。
- 标签列表只占一个 Tab 停靠点，禁用的标签会被跳过。
- 移动焦点时会同时选中标签。如果面板显示较慢（例如需要加载数据），请设置 `activationMode="manual"`。

| 按键                       | 作用                            |
| -------------------------- | ------------------------------- |
| `ArrowRight` / `ArrowLeft` | 横向排列时，下一个 / 上一个标签 |
| `ArrowDown` / `ArrowUp`    | 纵向排列时，下一个 / 上一个标签 |
| `Home` / `End`             | 第一个 / 最后一个标签           |
| `Enter` / `Space`          | 选中当前聚焦的标签              |

## 注意事项

- `listProps`、`triggerProps` 或 `contentProps` 中的 `className` 会替换对应的 `classNames` slot，而不是合并。
- `triggerProps` 中的 `disabled` 会覆盖 `Tabs` 和各项的 `disabled`。
- 设置 `enableIndicator={false}` 后，由各标签自行绘制选中样式，因此 `indicatorRoot`、`indicator` 两个 slot 不生效，选中背景的圆角也不受 `shape` 影响。自行组合时，`TabsList` 和 `TabsTrigger` 都要设置。
- 在从右到左的布局中，标签从右侧开始排列，`ArrowLeft` 和 `ArrowRight` 的作用互换。方向取自 `dir` 或 `ConfigProvider` 的 `direction`。
- 可通过 `ConfigProvider` 的 `tabs` 统一设置所有标签页的 `classNames`、`enableIndicator`、`orientation` 和 `size`。
