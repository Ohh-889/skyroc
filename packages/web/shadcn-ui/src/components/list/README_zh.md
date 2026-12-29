# List 列表

[English](./README.md) | 简体中文

纵向展示一组列表项，每项可包含标题、描述以及两侧的内容。使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`List`**：传入 `items`，自动渲染完整结构，适合大多数场景。
- **`ListRoot` / `ListItem` / `ListContent` / `ListTitle` / `ListDescription`**：自行组合各部分，适合需要完全控制结构的场景。

## 使用

```tsx
import { List } from '@skyroc/web-ui';
import { Bell, ChevronRight, Settings } from 'lucide-react';

const items = [
  {
    description: '你有 3 条未读消息。',
    leading: <Bell />,
    title: '通知'
  },
  {
    description: '管理你的账号设置。',
    leading: <Settings />,
    title: '设置'
  }
];

const Demo = () => (
  <List
    items={items}
    trailing={<ChevronRight />}
  />
);
```

`List` 上的 `leading` 和 `trailing` 对所有列表项生效，在单个列表项上设置可将其覆盖。

### 附加内容

`content` 显示在标题和描述下方。

```tsx
<List
  items={[
    {
      content: <span className="text-xs text-muted-foreground">5 分钟前</span>,
      description: '1.2.0 版本已上线。',
      title: '部署完成'
    }
  ]}
/>
```

### 分隔线

除最后一项外，每项后面都会显示分隔线。将列表项的 `divider` 设为 `false` 可隐藏，传入元素可替换。分隔线外层已有 `<li>`，无需自行添加。

```tsx
<List
  items={[
    { divider: false, title: '下方无分隔线' },
    { divider: <Divider border="dashed" />, title: '下方为虚线' },
    { title: '最后一项' }
  ]}
/>
```

### 尺寸

`size` 影响字号与间距。

```tsx
<List
  items={items}
  size="lg"
/>
```

### 组合使用

`size` 不通过 context 共享，需要分别传给各部分。分隔线不会自动添加。

```tsx
<ListRoot size="lg">
  <ListItem size="lg">
    <Bell />
    <ListContent size="lg">
      <ListTitle size="lg">通知</ListTitle>
      <ListDescription size="lg">你有 3 条未读消息。</ListDescription>
    </ListContent>
    <ChevronRight />
  </ListItem>
</ListRoot>
```

`ListItemUI` 的属性与 `items` 中的每一项相同，会渲染完整的列表项，可放在 `ListRoot` 中使用。未设置 `divider` 时不显示分隔线。

## API

### List

同时支持原生 `<ul>` 的属性，这些属性会传给根元素。`children` 会被忽略。

| 属性               | 类型                                            | 默认值 | 说明                                                  |
| ------------------ | ----------------------------------------------- | ------ | ----------------------------------------------------- |
| `items`            | `ListItemUIProps[]`                             | -      | 列表项，必填                                          |
| `leading`          | `ReactNode`                                     | -      | 每项开头的内容                                        |
| `trailing`         | `ReactNode`                                     | -      | 每项末尾的内容                                        |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'` | 字号与间距                                            |
| `className`        | `ClassValue`                                    | -      | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`       | `ListUi`                                        | -      | 各 slot 的 class                                      |
| `contentProps`     | `ListContentProps`                              | -      | 传给每个 `ListContent` 的属性                         |
| `titleProps`       | `ListTitleProps`                                | -      | 传给每个 `ListTitle` 的属性                           |
| `descriptionProps` | `ListDescriptionProps`                          | -      | 传给每个 `ListDescription` 的属性                     |

### ListItemUIProps

`items` 中每一项的类型。同时支持原生 `<li>` 的属性，如 `onClick`。

| 属性          | 类型                   | 默认值                | 说明                                    |
| ------------- | ---------------------- | --------------------- | --------------------------------------- |
| `title`       | `ReactNode`            | -                     | 标题                                    |
| `description` | `ReactNode`            | -                     | 描述                                    |
| `content`     | `ReactNode`            | -                     | 标题和描述下方的内容                    |
| `divider`     | `ReactNode \| boolean` | 除最后一项外为 `true` | 是否显示该项后的分隔线，或自定义元素    |
| `className`   | `ClassValue`           | -                     | 列表项 class，与 `classNames.item` 合并 |

还支持 `leading`、`trailing`、`size`、`classNames`、`contentProps`、`titleProps` 和 `descriptionProps`，会覆盖 `List` 上的同名属性。

### 子组件

所有子组件都支持对应元素的原生属性，以及 `className`、`size`。

| 子组件            | 渲染元素 |
| ----------------- | -------- |
| `ListRoot`        | `<ul>`   |
| `ListItem`        | `<li>`   |
| `ListContent`     | `<div>`  |
| `ListTitle`       | `<h3>`   |
| `ListDescription` | `<p>`    |

### classNames 插槽

| Slot          | 对应元素                      |
| ------------- | ----------------------------- |
| `root`        | 最外层列表                    |
| `item`        | 列表项                        |
| `content`     | 标题、描述和 `content` 的容器 |
| `title`       | 标题                          |
| `description` | 描述                          |

## 无障碍

- 在列表项上设置 `onClick` 不会使其支持键盘操作。列表项可点击时，请在其中放置链接或按钮，例如放在 `title` 中。
- 标题渲染为 `<h3>`，需要其他标题级别时请自行组合各部分。
- `description` 渲染在 `<p>` 中，请勿放置块级元素，可改用 `content`。

## 注意事项

- 列表项默认不显示手型光标，整项可点击时请在列表项的 class 中添加 `cursor-pointer`。
- 列表项上的 `classNames`、`titleProps` 等对象会取代 `List` 上的同名属性，而不是合并。
- `contentProps`、`titleProps`、`descriptionProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 列表项以索引作为 key。如果列表项带有状态且会重新排序，请使用 `ListRoot` 和 `ListItemUI` 并自行设置 key。
- 可通过 `ConfigProvider` 的 `list` 统一设置所有 `List` 的 `className`、`classNames` 和 `size`，对自行组合的列表不生效。
