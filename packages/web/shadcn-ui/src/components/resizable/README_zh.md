# Resizable 可调整面板

[English](./README.md) | 简体中文

可以拖动分隔条调整大小的面板，适合侧边栏加主内容区等分栏布局。基于 [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) v4 封装，使用 `tailwind-variants` 管理样式。

只需要展开和收起内容时，请使用 [`Collapsible`](../collapsible)。

## 使用

```tsx
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@skyroc/web-ui';

const Demo = () => (
  <div className="h-60 rounded-lg border">
    <ResizablePanelGroup>
      <ResizablePanel
        defaultSize="30%"
        minSize="20%"
      >
        侧边栏
      </ResizablePanel>
      <ResizableHandle
        withHandle
        aria-label="调整侧边栏宽度"
      />
      <ResizablePanel minSize="30%">主内容</ResizablePanel>
    </ResizablePanelGroup>
  </div>
);
```

面板组会撑满父元素，因此请在父元素上设置高度。面板和分隔条必须是面板组的直接子元素。

### 尺寸单位

适用于 `defaultSize`、`minSize`、`maxSize` 和 `collapsedSize`。**数字表示像素**，百分比请使用字符串。

| 值                 | 含义         |
| ------------------ | ------------ |
| `200`、`"200px"`   | 200 像素     |
| `"50%"`、`"50"`    | 面板组的 50% |
| `"10rem"`、`"2em"` | 相对字号     |
| `"50vh"`、`"50vw"` | 相对视口     |

### 纵向

```tsx
<ResizablePanelGroup orientation="vertical">
  <ResizablePanel defaultSize="25%">头部</ResizablePanel>
  <ResizableHandle aria-label="调整头部高度" />
  <ResizablePanel>内容</ResizablePanel>
</ResizablePanelGroup>
```

### 嵌套

在面板中放入另一个面板组，即可继续拆分。

```tsx
<ResizablePanelGroup>
  <ResizablePanel>一</ResizablePanel>
  <ResizableHandle aria-label="调整列宽" />
  <ResizablePanel>
    <ResizablePanelGroup orientation="vertical">
      <ResizablePanel>二</ResizablePanel>
      <ResizableHandle aria-label="调整行高" />
      <ResizablePanel>三</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>
```

### 可折叠面板

设置 `collapsible` 后，面板被拖到小于 `minSize` 时会折叠为 `collapsedSize`。

```tsx
<ResizablePanel
  collapsible
  collapsedSize={48}
  defaultSize="30%"
  minSize={160}
>
  侧边栏
</ResizablePanel>
```

### 自定义图标

`withHandle` 会在分隔条上显示抓手图标。需要替换时，将单个 React 元素作为 `children` 传入。未设置 `withHandle` 时不会渲染 `children`。

```tsx
<ResizableHandle
  withHandle
  aria-label="调整侧边栏宽度"
>
  <CircleDashed />
</ResizableHandle>
```

### 记住布局

在 `onLayoutChanged` 中保存布局，再通过 `defaultLayout` 传回。布局按面板 `id` 存储，因此请为每个面板设置固定的 `id`。

```tsx
const [defaultLayout] = useState(() => {
  const saved = localStorage.getItem('layout');

  return saved ? JSON.parse(saved) : undefined;
});

<ResizablePanelGroup
  defaultLayout={defaultLayout}
  onLayoutChanged={layout => localStorage.setItem('layout', JSON.stringify(layout))}
>
  <ResizablePanel id="sidebar">侧边栏</ResizablePanel>
  <ResizableHandle aria-label="调整侧边栏宽度" />
  <ResizablePanel id="main">主内容</ResizablePanel>
</ResizablePanelGroup>;
```

该示例在渲染时读取 `localStorage`，仅适用于客户端渲染的应用。

### 尺寸

面板组的 `size` 决定字号，分隔条的 `size` 决定图标外框的大小。两者互不影响，需要保持一致时请同时设置。

| 尺寸  | 面板组字号 | 图标外框   |
| ----- | ---------- | ---------- |
| `xs`  | 10px       | 8 × 10.5px |
| `sm`  | 12px       | 10 × 13px  |
| `md`  | 14px       | 12 × 16px  |
| `lg`  | 16px       | 14 × 18px  |
| `xl`  | 18px       | 16 × 21px  |
| `2xl` | 20px       | 18 × 24px  |

### 自定义样式

可以通过 `data-separator` 属性按状态设置分隔条样式，取值为 `inactive`、`hover`、`active`、`focus` 或 `disabled`。

```tsx
<ResizableHandle
  withHandle
  aria-label="调整侧边栏宽度"
  className="data-[separator=active]:bg-primary data-[separator=hover]:bg-primary"
  classNames={{ handleIconRoot: 'bg-background' }}
/>
```

## API

### ResizablePanelGroup

同时支持原生 `<div>` 属性。

| 属性              | 类型                                            | 默认值         | 说明                                           |
| ----------------- | ----------------------------------------------- | -------------- | ---------------------------------------------- |
| `orientation`     | `'horizontal' \| 'vertical'`                    | `'horizontal'` | 面板的排列方向                                 |
| `defaultLayout`   | `Record<string, number>`                        | -              | 初始布局，键为面板 `id`，值为百分比            |
| `onLayoutChange`  | `(layout: Record<string, number>) => void`      | -              | 拖动过程中持续触发                             |
| `onLayoutChanged` | `(layout: Record<string, number>) => void`      | -              | 布局变化完成、指针松开后触发，适合用于保存布局 |
| `disabled`        | `boolean`                                       | `false`        | 是否禁止调整大小                               |
| `disableCursor`   | `boolean`                                       | `false`        | 调整大小时是否不改变光标                       |
| `groupRef`        | `Ref<GroupImperativeHandle>`                    | -              | 提供 `getLayout` 和 `setLayout` 方法           |
| `elementRef`      | `Ref<HTMLDivElement>`                           | -              | 根元素的 ref                                   |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`         | 字号                                           |
| `className`       | `ClassValue`                                    | -              | 根元素 class                                   |

### ResizablePanel

直接导出 `react-resizable-panels` 的 `Panel`，同时支持原生 `<div>` 属性。

| 属性                  | 类型                                                | 默认值                     | 说明                                                               |
| --------------------- | --------------------------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `defaultSize`         | `number \| string`                                  | -                          | 初始大小，不设置时自动分配                                         |
| `minSize`             | `number \| string`                                  | `'0%'`                     | 最小值                                                             |
| `maxSize`             | `number \| string`                                  | `'100%'`                   | 最大值                                                             |
| `collapsible`         | `boolean`                                           | `false`                    | 拖到小于 `minSize` 时是否折叠                                      |
| `collapsedSize`       | `number \| string`                                  | `'0%'`                     | 折叠后的大小                                                       |
| `disabled`            | `boolean`                                           | `false`                    | 是否固定大小，调整其他面板时也不会改变                             |
| `groupResizeBehavior` | `'preserve-relative-size' \| 'preserve-pixel-size'` | `'preserve-relative-size'` | 面板组自身大小变化时，保持百分比还是像素大小                       |
| `onResize`            | `(size, id, prevSize) => void`                      | -                          | 大小变化时触发，尺寸对象包含 `asPercentage` 和 `inPixels`          |
| `panelRef`            | `Ref<PanelImperativeHandle>`                        | -                          | 提供 `collapse`、`expand`、`isCollapsed`、`getSize`、`resize` 方法 |
| `elementRef`          | `Ref<HTMLDivElement>`                               | -                          | 根元素的 ref                                                       |
| `id`                  | `string \| number`                                  | -                          | 面板在布局中的标识                                                 |
| `className`           | `string`                                            | -                          | 包裹内容的内层元素 class                                           |

### ResizableHandle

同时支持除 `role` 和 `tabIndex` 以外的原生 `<div>` 属性。

| 属性                 | 类型                                                          | 默认值             | 说明                                               |
| -------------------- | ------------------------------------------------------------- | ------------------ | -------------------------------------------------- |
| `withHandle`         | `boolean`                                                     | `false`            | 是否在分隔条上显示图标                             |
| `children`           | `ReactNode`                                                   | `<GripVertical />` | 自定义图标，须为单个 React 元素                    |
| `disabled`           | `boolean`                                                     | `false`            | 是否禁用该分隔条，面板仍可能因其他分隔条而改变大小 |
| `disableDoubleClick` | `boolean`                                                     | `false`            | 双击时是否不将面板恢复为 `defaultSize`             |
| `elementRef`         | `Ref<HTMLDivElement>`                                         | -                  | 根元素的 ref                                       |
| `size`               | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`               | `'md'`             | 图标外框的大小                                     |
| `className`          | `ClassValue`                                                  | -                  | 分隔条 class                                       |
| `classNames`         | `Pick<ResizableClassNames, 'handleIcon' \| 'handleIconRoot'>` | -                  | 各插槽的 class                                     |

### classNames 插槽

| Slot             | 对应元素 |
| ---------------- | -------- |
| `handleIconRoot` | 图标外框 |
| `handleIcon`     | 图标     |

## 无障碍

- 分隔条的角色为 `separator`，可以聚焦。请为每个分隔条设置 `aria-label`。

| 按键                       | 操作                                   |
| -------------------------- | -------------------------------------- |
| `ArrowLeft` / `ArrowRight` | 横向面板组中每次调整 5%                |
| `ArrowUp` / `ArrowDown`    | 纵向面板组中每次调整 5%                |
| `Home` / `End`             | 将分隔条前的面板调到最小或最大         |
| `Enter`                    | 折叠或展开分隔条前的面板（须为可折叠） |
| `F6` / `Shift + F6`        | 聚焦到组内下一个或上一个分隔条         |

## 注意事项

- 在面板组上设置宽高 class 不会生效，因为底层库用内联样式将两者设为 `100%`。请设置父元素的大小，或使用 `style`。
- 没有转出 `react-resizable-panels` 的 hooks 和类型，如 `usePanelRef`、`PanelImperativeHandle`，需要时请安装该包后导入。
