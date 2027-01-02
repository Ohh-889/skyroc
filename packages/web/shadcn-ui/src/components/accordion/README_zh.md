# Accordion 手风琴

[English](./README.md) | 简体中文

将内容分组为可折叠的面板。基于 [Radix UI Accordion](https://www.radix-ui.com/primitives/docs/components/accordion) 构建，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Accordion`**：传入 `items` 数组，自动渲染完整结构，适合大多数场景。
- **`AccordionRoot` / `AccordionItem` / `AccordionHeader` / `AccordionTrigger` / `AccordionContent`**：需要完全控制结构时，自行组合各部分。

用一排标签切换、同时只显示一个面板时，请使用 [`Tabs`](../tabs/README_zh.md)；只有一个可折叠区块时，请使用 [`Collapsible`](../collapsible/README_zh.md)。

## 使用

```tsx
import { Accordion } from '@skyroc/web-ui';
import type { AccordionItemData } from '@skyroc/web-ui';
import { Info } from 'lucide-react';

const items: AccordionItemData[] = [
  {
    children: '支持，遵循 WAI-ARIA 设计模式。',
    leading: <Info />,
    title: '是否支持无障碍访问？',
    value: 'accessible'
  },
  {
    children: '可以，通过 classNames 设置各个 slot 的样式。',
    title: '能否自定义样式？',
    value: 'styled'
  }
];

const Demo = () => (
  <Accordion
    collapsible
    defaultValue="accessible"
    items={items}
    type="single"
  />
);
```

### 单选与多选

| 属性                        | 行为                                             |
| --------------------------- | ------------------------------------------------ |
| `type="single"`             | 同时只展开一个面板，点击已展开的面板不会将其收起 |
| `type="single" collapsible` | 同时只展开一个面板，点击已展开的面板可将其收起   |
| `type="multiple"`           | 可同时展开任意数量的面板                         |

未设置 `defaultValue` 或 `value` 时，所有面板初始均为收起状态。

### 受控模式

`value` 在 `single` 模式下为 `string`，在 `multiple` 模式下为 `string[]`。

```tsx
const [value, setValue] = useState<string[]>([]);

<Accordion
  items={items}
  type="multiple"
  value={value}
  onValueChange={setValue}
/>;
```

### 图标与插槽

`triggerLeading` 和 `triggerTrailing` 对所有触发器生效，条目自身的 `leading`、`trailing` 优先级更高。`triggerIcon` 会替换所有条目的默认箭头。

```tsx
<Accordion
  items={items}
  triggerIcon={<Plus />}
  triggerLeading={<Info />}
  type="single"
/>
```

### 自定义样式

```tsx
<Accordion
  classNames={{
    content: 'px-3',
    item: 'border-b-0',
    trigger: 'rounded-md px-3 hover:bg-muted'
  }}
  items={items}
  type="single"
/>
```

### 组合使用

`size` 不通过 context 共享，需要分别传给 Root、Trigger 和 Content。

```tsx
<AccordionRoot
  collapsible
  size="lg"
  type="single"
>
  <AccordionItem value="1">
    <AccordionHeader>
      <AccordionTrigger
        leading={<Info />}
        size="lg"
      >
        标题
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionContent size="lg">内容</AccordionContent>
  </AccordionItem>
</AccordionRoot>
```

## API

### Accordion

同时支持 Radix Accordion Root 的其他属性。

| 属性              | 类型                                                   | 默认值            | 说明                                                  |
| ----------------- | ------------------------------------------------------ | ----------------- | ----------------------------------------------------- |
| `items`           | `AccordionItemData[]`                                  | 必填              | 要渲染的条目列表                                      |
| `type`            | `'single' \| 'multiple'`                               | 必填              | 选择模式                                              |
| `collapsible`     | `boolean`                                              | `false`           | 是否允许收起已展开的面板，仅 `single` 模式可用        |
| `value`           | `string \| string[]`                                   | -                 | 当前展开的面板（受控）                                |
| `defaultValue`    | `string \| string[]`                                   | -                 | 初始展开的面板（非受控）                              |
| `onValueChange`   | `(value: string) => void \| (value: string[]) => void` | -                 | 展开的面板变化时触发                                  |
| `disabled`        | `boolean`                                              | `false`           | 禁用整个手风琴                                        |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`        | `'md'`            | 字号与间距                                            |
| `className`       | `ClassValue`                                           | -                 | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`      | `AccordionClassNames`                                  | -                 | 各 slot 的 class                                      |
| `triggerIcon`     | `ReactNode`                                            | `<ChevronDown />` | 所有触发器的展开图标                                  |
| `triggerLeading`  | `ReactNode`                                            | -                 | 标题前的默认内容                                      |
| `triggerTrailing` | `ReactNode`                                            | -                 | 标题后的默认内容                                      |
| `headerProps`     | `AccordionHeaderProps`                                 | -                 | 传给每个 Header 的属性                                |
| `triggerProps`    | `AccordionTriggerProps`                                | -                 | 传给每个 Trigger 的属性                               |
| `contentProps`    | `AccordionContentProps`                                | -                 | 传给每个 Content 的属性                               |
| `itemProps`       | `Omit<AccordionItemProps, 'value'>`                    | -                 | 传给每个 Item 的属性                                  |

### AccordionItemData

| 字段       | 类型        | 默认值  | 说明                            |
| ---------- | ----------- | ------- | ------------------------------- |
| `value`    | `string`    | 必填    | 唯一标识，同时用作 React 的 key |
| `title`    | `ReactNode` | 必填    | 触发器标题                      |
| `children` | `ReactNode` | 必填    | 面板内容                        |
| `leading`  | `ReactNode` | -       | 标题前的内容                    |
| `trailing` | `ReactNode` | -       | 标题后的内容                    |
| `disabled` | `boolean`   | `false` | 禁用该条目                      |

### classNames 插槽

| Slot                 | 对应元素               |
| -------------------- | ---------------------- |
| `root`               | 最外层容器             |
| `item`               | 每个条目，默认带下边框 |
| `header`             | 触发器的外层容器       |
| `trigger`            | 可点击的按钮           |
| `triggerLeadingIcon` | 标题前的元素           |
| `triggerIcon`        | 展开图标               |
| `content`            | 可折叠的内容区         |

## 注意事项

- `type="single"` 时，点击已展开的面板不会收起。需要收起时，加上 `collapsible`。
- 条目无法单独关闭 `triggerLeading` 或 `triggerTrailing`：`leading`、`trailing` 传 `null` 或 `false` 时仍会使用它们。只有部分条目需要时，直接写在这些条目上。
- `itemProps.disabled` 会覆盖每个条目自身的 `disabled`。只禁用部分条目时，在 `items` 里设置 `disabled`。
- `headerProps`、`triggerProps`、`contentProps`、`itemProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。同一个 slot 的 class 只写在一处。
- 组合使用时，`AccordionRoot` 的 `size` 不会传给其他部分。需要给 `AccordionTrigger` 和 `AccordionContent` 传相同的 `size`。
