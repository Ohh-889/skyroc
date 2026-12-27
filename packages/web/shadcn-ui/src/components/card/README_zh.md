# Card 卡片

[English](./README.md) | 简体中文

将相关的内容和操作放在带边框的容器中。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Card`**：传入 `title`、`extra`、`footer`，自动渲染完整结构，适合大多数场景。
- **`CardRoot` / `CardHeader` / `CardTitleRoot` / `CardTitle` / `CardContent` / `CardFooter`**：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import { ButtonIcon, Card } from '@skyroc/web-ui';
import { Rocket, Settings } from 'lucide-react';

const Demo = () => (
  <Card
    footer="5 分钟前更新"
    title="部署"
    titleLeading={<Rocket className="size-4" />}
    extra={
      <ButtonIcon aria-label="设置">
        <Settings />
      </ButtonIcon>
    }
  >
    <p>本周共部署 12 次。</p>
  </Card>
);
```

`extra` 位于头部末尾。没有标题、`extra` 和 `header` 时，不渲染头部。

### 底部

字符串或数字会自动用 `CardFooter` 包裹。其他元素会原样渲染，没有内边距，需要自行用 `CardFooter` 包裹。

```tsx
<Card
  title="删除项目"
  footer={
    <CardFooter className="justify-end gap-2">
      <Button variant="outline">取消</Button>
      <Button color="destructive">删除</Button>
    </CardFooter>
  }
>
  此操作无法撤销。
</Card>
```

### 分隔线

设置 `split` 可在头部、内容和底部之间显示分隔线。

```tsx
<Card
  split
  footer="底部"
  title="标题"
>
  内容
</Card>
```

### 内容滚动

限制卡片高度后，内容区会滚动，头部和底部保持不动。设置 `scrollable={false}` 后，内容会直接溢出。

```tsx
<Card
  split
  className="h-80"
  title="动态"
>
  <ActivityList />
</Card>
```

### 自定义头部

`titleRoot` 替换标题行，保留 `extra`。`header` 替换头部内的所有内容，包括 `extra`。

```tsx
<Card
  extra={<Button size="sm">编辑</Button>}
  titleRoot={
    <div>
      <CardTitle>个人资料</CardTitle>
      <p className="text-muted-foreground">团队成员可见。</p>
    </div>
  }
>
  内容
</Card>
```

### 组合使用

`size` 不通过 context 共享，需要分别传给各部分。

```tsx
<CardRoot
  split
  size="lg"
>
  <CardHeader size="lg">
    <CardTitleRoot
      leading={<Rocket className="size-4" />}
      size="lg"
    >
      <CardTitle size="lg">标题</CardTitle>
    </CardTitleRoot>
  </CardHeader>
  <CardContent size="lg">内容</CardContent>
  <CardFooter size="lg">底部</CardFooter>
</CardRoot>
```

## API

### Card

同时支持原生 `div` 的属性，这些属性会传给根元素。

| 属性             | 类型                                            | 默认值  | 说明                                                  |
| ---------------- | ----------------------------------------------- | ------- | ----------------------------------------------------- |
| `title`          | `ReactNode`                                     | -       | 标题，字符串或数字会用 `CardTitle` 包裹               |
| `titleLeading`   | `ReactNode`                                     | -       | 标题前的内容                                          |
| `titleTrailing`  | `ReactNode`                                     | -       | 标题后的内容                                          |
| `extra`          | `ReactNode`                                     | -       | 头部末尾的内容，如操作按钮                            |
| `children`       | `ReactNode`                                     | -       | 卡片内容                                              |
| `footer`         | `ReactNode`                                     | -       | 底部内容，字符串或数字会用 `CardFooter` 包裹          |
| `titleRoot`      | `ReactNode`                                     | -       | 替换标题行                                            |
| `header`         | `ReactNode`                                     | -       | 替换头部内的所有内容                                  |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 字号与间距                                            |
| `split`          | `boolean`                                       | `false` | 在各区域之间显示分隔线                                |
| `scrollable`     | `boolean`                                       | `true`  | 内容溢出时可滚动                                      |
| `className`      | `ClassValue`                                    | -       | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`     | `CardUi`                                        | -       | 各 slot 的 class                                      |
| `headerProps`    | `CardHeaderProps`                               | -       | 传给 `CardHeader` 的属性                              |
| `titleRootProps` | `CardTitleRootProps`                            | -       | 传给 `CardTitleRoot` 的属性                           |
| `titleProps`     | `CardTitleProps`                                | -       | 传给 `CardTitle` 的属性                               |
| `contentProps`   | `CardContentProps`                              | -       | 传给 `CardContent` 的属性                             |
| `footerProps`    | `CardFooterProps`                               | -       | 传给 `CardFooter` 的属性                              |

### 子组件

所有子组件都渲染为 `div`，支持其原生属性以及 `className`、`size`。部分子组件还支持其他属性：

| 子组件          | 额外属性              |
| --------------- | --------------------- |
| `CardRoot`      | `split`               |
| `CardTitleRoot` | `leading`、`trailing` |
| `CardContent`   | `scrollable`          |

### classNames 插槽

| Slot        | 对应元素                   |
| ----------- | -------------------------- |
| `root`      | 最外层容器                 |
| `header`    | 头部                       |
| `titleRoot` | 标题行，包括标题前后的内容 |
| `title`     | 标题文字                   |
| `content`   | 内容区                     |
| `footer`    | 底部                       |

## 注意事项

- `classNames.title` 和 `titleProps` 仅在 `title` 为字符串或数字时生效，`classNames.footer` 和 `footerProps` 对 `footer` 同理。
- `headerProps`、`titleRootProps`、`titleProps`、`contentProps`、`footerProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 标题渲染为 `div`，不是标题标签。如需纳入文档大纲，请设置 `titleProps={{ role: 'heading', 'aria-level': 2 }}`。
