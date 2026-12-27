# Drawer 抽屉

[English](./README.md) | 简体中文

从屏幕边缘滑入的面板，适合在不离开当前页面的情况下查看详情、填写表单或展示导航。基于 [`Dialog`](../dialog) 和 [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) 封装，使用 `tailwind-variants` 管理样式。

需要在屏幕中央完成简短任务时，请使用 [`Dialog`](../dialog)；移动端需要可拖拽关闭的面板时，请使用 [`BottomSheet`](../bottom-sheet)。

## 使用

```tsx
import { Button, Drawer } from '@skyroc/web-ui';

const Demo = () => (
  <Drawer
    closeProps={{ 'aria-label': '关闭' }}
    description="修改姓名和邮箱。"
    okText="保存"
    title="编辑资料"
    trigger={<Button>编辑</Button>}
    onOk={() => console.log('saved')}
  >
    <p>表单内容</p>
  </Drawer>
);
```

抽屉的角落有关闭按钮，页脚有确定按钮，点击任意一个都会关闭抽屉。

### 方向

默认从右侧滑入，可通过 `contentProps.side` 修改。

```tsx
<Drawer
  contentProps={{ side: 'left' }}
  description="前往其他页面。"
  title="导航"
  trigger={<Button>菜单</Button>}
>
  <nav>链接</nav>
</Drawer>
```

`left` 和 `right` 方向的抽屉与屏幕同高，宽度为屏幕的四分之三，从 `sm` 断点起最大为 384px。`top` 和 `bottom` 方向的抽屉与屏幕同宽，高度随内容增长，并在另一侧留出一段空白。

### 受控

```tsx
const [open, setOpen] = useState(false);

<Drawer
  description="所选订单的详细信息。"
  open={open}
  title="订单 #4189"
  trigger={<Button>查看</Button>}
  onOpenChange={setOpen}
>
  <p>订单详情</p>
</Drawer>;
```

从其他位置打开抽屉时，可以不传 `trigger`。

### 异步提交

需要等请求完成后再关闭时，在 `onOk` 中调用 `event.preventDefault()`，然后自行关闭。

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

const handleOk = async (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
  setLoading(true);

  try {
    await saveProfile();
    setOpen(false);
  } finally {
    setLoading(false);
  }
};

<Drawer
  description="修改姓名和邮箱。"
  okButtonProps={{ loading }}
  open={open}
  title="编辑资料"
  trigger={<Button>编辑</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
/>;
```

### 页脚

`footer` 会替换确定按钮，传入 `null` 或 `false` 则不显示页脚。用 `DialogClose` 包裹按钮，点击后会关闭抽屉。

```tsx
<Drawer
  description="选择要显示的内容。"
  title="筛选"
  trigger={<Button>筛选</Button>}
  footer={
    <>
      <DialogClose>
        <Button variant="outline">取消</Button>
      </DialogClose>
      <Button>应用</Button>
    </>
  }
>
  <p>筛选项</p>
</Drawer>
```

### 长内容

内容放不下时，会在头部和页脚之间滚动，头部和页脚始终可见。设置 `scrollable={false}` 可关闭滚动，例如内容边缘的焦点环或阴影被裁剪时。此时需要确保内容能完整放进抽屉。

### 尺寸

`size` 影响字号和间距，不影响抽屉宽度。它对确定按钮不生效，请使用 `okButtonProps.size`。

| 尺寸  | 字号 | 标题字号 |
| ----- | ---- | -------- |
| `xs`  | 10px | 12px     |
| `sm`  | 12px | 14px     |
| `md`  | 14px | 16px     |
| `lg`  | 16px | 18px     |
| `xl`  | 18px | 20px     |
| `2xl` | 20px | 24px     |

### 自定义样式

`className` 作用于面板，可用来修改宽度，其他部分使用 `classNames`。

```tsx
<Drawer
  className="w-full sm:max-w-xl"
  classNames={{ overlay: 'bg-black/40' }}
  description="所选订单的详细信息。"
  title="订单 #4189"
  trigger={<Button>查看</Button>}
/>
```

### 组合使用

需要完全控制结构时，可将 `DrawerContent` 与 `Dialog` 的各部分组合。`size` 不通过 context 共享，需要分别传给各部分。

```tsx
<DialogRoot>
  <DialogTrigger asChild>
    <Button>打开</Button>
  </DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DrawerContent side="left">
      <DialogHeader>
        <DialogTitle>标题</DialogTitle>
        <DialogDescription>描述</DialogDescription>
      </DialogHeader>
      <div className="grow overflow-auto">内容</div>
    </DrawerContent>
  </DialogPortal>
</DialogRoot>
```

## API

### Drawer

| 属性               | 类型                                               | 默认值  | 说明                                                   |
| ------------------ | -------------------------------------------------- | ------- | ------------------------------------------------------ |
| `trigger`          | `ReactNode`                                        | -       | 打开抽屉的元素，须为单个 React 元素                    |
| `title`            | `ReactNode`                                        | -       | 标题                                                   |
| `description`      | `ReactNode`                                        | -       | 标题下方的描述，不传时不渲染                           |
| `children`         | `ReactNode`                                        | -       | 头部与页脚之间的内容                                   |
| `scrollable`       | `boolean`                                          | `true`  | 内容放不下时是否滚动                                   |
| `footer`           | `ReactNode \| null \| false`                       | -       | 替换确定按钮，`null` 或 `false` 不显示页脚             |
| `okText`           | `ReactNode`                                        | `'OK'`  | 确定按钮的文字                                         |
| `onOk`             | `(e: React.MouseEvent<HTMLButtonElement>) => void` | -       | 点击确定按钮时触发                                     |
| `showCloseButton`  | `boolean`                                          | `true`  | 是否在角落显示关闭按钮                                 |
| `open`             | `boolean`                                          | -       | 打开状态（受控）                                       |
| `defaultOpen`      | `boolean`                                          | `false` | 初始打开状态（非受控）                                 |
| `onOpenChange`     | `(open: boolean) => void`                          | -       | 打开状态变化时触发                                     |
| `modal`            | `boolean`                                          | `true`  | 是否禁止与页面其他部分交互，为 `false` 时也没有遮罩    |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`    | `'md'`  | 字号与间距                                             |
| `className`        | `ClassValue`                                       | -       | 面板 class，与 `classNames.content` 同时设置时取代后者 |
| `classNames`       | `DrawerClassNames`                                 | -       | 各插槽的 class                                         |
| `contentProps`     | `DrawerContentProps`                               | -       | 传给 `DrawerContent` 的属性，如 `side`                 |
| `overlayProps`     | `DialogOverlayProps`                               | -       | 传给遮罩的属性                                         |
| `headerProps`      | `DialogHeaderProps`                                | -       | 传给头部的属性                                         |
| `titleProps`       | `DialogTitleProps`                                 | -       | 传给标题的属性                                         |
| `descriptionProps` | `DialogDescriptionProps`                           | -       | 传给描述的属性                                         |
| `footerProps`      | `DialogFooterProps`                                | -       | 传给页脚的属性                                         |
| `closeProps`       | `DialogCloseProps`                                 | -       | 传给关闭按钮的属性                                     |
| `okButtonProps`    | `ButtonProps`                                      | -       | 传给确定按钮的属性，其中的 `onClick` 会取代 `onOk`     |

### DrawerContent

同时支持 Radix `Dialog.Content` 的其他属性，如 `onEscapeKeyDown`、`onInteractOutside`。

| 属性        | 类型                                            | 默认值    | 说明         |
| ----------- | ----------------------------------------------- | --------- | ------------ |
| `side`      | `'top' \| 'right' \| 'bottom' \| 'left'`        | `'right'` | 从哪一侧滑入 |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`    | 字号与间距   |
| `className` | `ClassValue`                                    | -         | 面板 class   |

### classNames 插槽

| Slot          | 对应元素         |
| ------------- | ---------------- |
| `overlay`     | 遮罩             |
| `content`     | 面板             |
| `header`      | 标题与描述的容器 |
| `title`       | 标题             |
| `description` | 描述             |
| `footer`      | 页脚             |
| `close`       | 角落的关闭按钮   |

## 无障碍

- 请始终设置 `title`，它是抽屉的无障碍名称。
- 关闭按钮只有图标，请通过 `closeProps={{ 'aria-label': '关闭' }}` 为其命名。
- 不传 `description` 时，Radix 会在开发环境输出警告。确实不需要描述时，可传入 `contentProps={{ 'aria-describedby': undefined }}`。
- 抽屉打开时焦点保持在其中。按 `Esc` 或点击外部会关闭抽屉，焦点回到触发元素。

## 注意事项

- `contentProps.className` 和 `contentProps.size` 对 `Drawer` 不生效，请使用 `className` 和 `size`。
- `overlayProps`、`headerProps`、`titleProps`、`descriptionProps`、`footerProps`、`closeProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- `left` 和 `right` 是物理方向，在从右到左的布局中不会互换。
- 可通过 `ConfigProvider` 的 `drawer` 统一设置所有抽屉的 `classNames` 和 `size`。
