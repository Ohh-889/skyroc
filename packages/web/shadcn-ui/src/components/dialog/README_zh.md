# Dialog 对话框

[English](./README.md) | 简体中文

在页面上方打开的对话框，用于展示表单、详情等通用内容。基于 [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) 构建，使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Dialog`**：传入 `trigger`、`title`、`description` 和 `footer`，自动渲染完整结构，适合大多数场景。
- **`DialogRoot` / `DialogTrigger` / `DialogContent` 等**：需要完全控制结构时，自行组合各个子组件。

删除数据等重要操作需要用户确认时，请使用 [`AlertDialog`](../alert-dialog)。

## 使用

```tsx
import { Button, Dialog, Input } from '@skyroc/web-ui';

const Demo = () => (
  <Dialog
    description="修改对外展示的名称。"
    okText="保存"
    title="编辑资料"
    trigger={<Button>编辑资料</Button>}
    onOk={() => saveProfile()}
  >
    <Input
      aria-label="名称"
      placeholder="名称"
    />
  </Dialog>
);
```

### 异步提交

点击确认按钮后对话框会关闭。如需等待请求完成再关闭，可在 `onOk` 中调用 `event.preventDefault()`，并自行控制 `open`。

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

async function handleOk(event: React.MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
  setLoading(true);

  try {
    await saveProfile();
    setOpen(false);
  } finally {
    setLoading(false);
  }
}

<Dialog
  okButtonProps={{ loading }}
  okText="保存"
  open={open}
  title="编辑资料"
  trigger={<Button>编辑资料</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
>
  <ProfileFields />
</Dialog>;
```

### 页脚

页脚默认只有一个确认按钮。如需在其后添加关闭按钮，可使用 `footerProps`。

```tsx
<Dialog
  footerProps={{ closeText: '取消', showCloseButton: true }}
  okText="保存"
  title="通知设置"
  trigger={<Button>设置</Button>}
/>
```

`footer` 会替换确认按钮，设为 `null` 或 `false` 时隐藏整个页脚。在自定义页脚中，`DialogAction` 是点击后会关闭对话框的按钮，`DialogClose` 则为你自己的按钮添加同样的行为。

```tsx
<Dialog
  title="邀请成员"
  trigger={<Button>邀请</Button>}
  footer={
    <>
      <DialogClose>
        <Button variant="outline">取消</Button>
      </DialogClose>
      <DialogAction onClick={sendInvite}>发送邀请</DialogAction>
    </>
  }
/>
```

### 禁止点击外部关闭

按 Escape 或点击外部都会关闭对话框。可通过 `contentProps` 修改，`onEscapeKeyDown` 的用法相同。

```tsx
<Dialog
  contentProps={{ onInteractOutside: event => event.preventDefault() }}
  title="编辑资料"
  trigger={<Button>编辑资料</Button>}
/>
```

### 长内容

对话框高度超出屏幕时会整体滚动，包括头部和页脚。如需让它们始终可见，请只让自己的内容滚动。

```tsx
<Dialog
  okText="同意"
  title="服务条款"
  trigger={<Button>查看条款</Button>}
>
  <div className="min-h-0 overflow-y-auto">{terms}</div>
</Dialog>
```

### 尺寸

`size` 控制最大宽度、字号和间距。

| 尺寸  | 最大宽度 | 字号 |
| ----- | -------- | ---- |
| `xs`  | 448px    | 10px |
| `sm`  | 448px    | 12px |
| `md`  | 512px    | 14px |
| `lg`  | 576px    | 16px |
| `xl`  | 672px    | 18px |
| `2xl` | 768px    | 20px |

默认的确认按钮会跟随 `size`；自定义 `footer` 中的按钮不会，需自行设置 `size`。

### 组合子组件

`DialogContent` 不包含 Portal、遮罩层和关闭按钮。`size` 不通过 context 共享，需要分别传给各部分。

```tsx
<DialogRoot>
  <DialogTrigger asChild>
    <Button>打开</Button>
  </DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent>
      <DialogHeader>
        <DialogTitle>标题</DialogTitle>
        <DialogDescription>描述</DialogDescription>
      </DialogHeader>
      <DialogClose aria-label="关闭" />
      <p>内容</p>
      <DialogFooter>
        <DialogAction>确定</DialogAction>
      </DialogFooter>
    </DialogContent>
  </DialogPortal>
</DialogRoot>
```

## API

### Dialog

`ref` 指向内容容器元素。

| 属性               | 类型                                               | 默认值  | 说明                                                       |
| ------------------ | -------------------------------------------------- | ------- | ---------------------------------------------------------- |
| `trigger`          | `ReactNode`                                        | -       | 打开对话框的元素，须为单个 React 元素                      |
| `title`            | `ReactNode`                                        | -       | 标题                                                       |
| `description`      | `ReactNode`                                        | -       | 标题下方的描述，不传则不渲染                               |
| `children`         | `ReactNode`                                        | -       | 头部与页脚之间的内容                                       |
| `footer`           | `ReactNode \| null \| false`                       | -       | 替换确认按钮，设为 `null` 或 `false` 时隐藏页脚            |
| `okText`           | `ReactNode`                                        | `'OK'`  | 确认按钮文本                                               |
| `onOk`             | `(e: React.MouseEvent<HTMLButtonElement>) => void` | -       | 点击确认按钮时触发                                         |
| `showCloseButton`  | `boolean`                                          | `true`  | 是否显示角落的关闭按钮                                     |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`    | `'md'`  | 最大宽度、字号与间距                                       |
| `open`             | `boolean`                                          | -       | 打开状态（受控）                                           |
| `defaultOpen`      | `boolean`                                          | `false` | 初始打开状态（非受控）                                     |
| `onOpenChange`     | `(open: boolean) => void`                          | -       | 打开状态变化时触发                                         |
| `modal`            | `boolean`                                          | `true`  | 是否阻止与页面其余部分交互，设为 `false` 时不显示遮罩层    |
| `className`        | `ClassValue`                                       | -       | 内容容器 class，与 `classNames.content` 同时设置时取代后者 |
| `classNames`       | `DialogClassNames`                                 | -       | 各插槽的 class                                             |
| `contentComponent` | `ComponentType<DialogContentProps>`                | -       | 用于替换 `DialogContent` 的组件                            |
| `okButtonProps`    | `ButtonProps`                                      | -       | 传给默认确认按钮的属性                                     |
| `contentProps`     | `DialogContentProps`                               | -       | 传给 `DialogContent` 的属性                                |
| `overlayProps`     | `DialogOverlayProps`                               | -       | 传给 `DialogOverlay` 的属性                                |
| `headerProps`      | `DialogHeaderProps`                                | -       | 传给 `DialogHeader` 的属性                                 |
| `titleProps`       | `DialogTitleProps`                                 | -       | 传给 `DialogTitle` 的属性                                  |
| `descriptionProps` | `DialogDescriptionProps`                           | -       | 传给 `DialogDescription` 的属性                            |
| `footerProps`      | `DialogFooterProps`                                | -       | 传给 `DialogFooter` 的属性                                 |
| `closeProps`       | `DialogCloseProps`                                 | -       | 传给角落关闭按钮的属性                                     |

### DialogFooter

同时支持原生 `footer` 元素的属性。

| 属性              | 类型        | 默认值    | 说明                         |
| ----------------- | ----------- | --------- | ---------------------------- |
| `showCloseButton` | `boolean`   | `false`   | 是否在内容之后添加关闭按钮   |
| `closeText`       | `ReactNode` | `'Close'` | `showCloseButton` 按钮的文本 |
| `size`            | 同上        | `'md'`    | 间距与关闭按钮的尺寸         |

### 子组件

| 子组件              | 说明                                          |
| ------------------- | --------------------------------------------- |
| `DialogRoot`        | 管理打开状态                                  |
| `DialogTrigger`     | 打开对话框，使用 `asChild` 可渲染自己的按钮   |
| `DialogPortal`      | 将对话框渲染到 `document.body` 或 `container` |
| `DialogOverlay`     | 遮罩层                                        |
| `DialogContent`     | 对话框容器                                    |
| `DialogHeader`      | 标题与描述的容器                              |
| `DialogTitle`       | 标题                                          |
| `DialogDescription` | 描述                                          |
| `DialogFooter`      | 操作按钮的容器                                |
| `DialogAction`      | 点击后关闭对话框的 `Button`                   |
| `DialogClose`       | 关闭对话框，没有 `children` 时渲染为图标按钮  |

### classNames 插槽

| Slot          | 对应元素         |
| ------------- | ---------------- |
| `overlay`     | 遮罩层           |
| `content`     | 对话框容器       |
| `header`      | 标题与描述的容器 |
| `title`       | 标题             |
| `description` | 描述             |
| `footer`      | 按钮区域         |
| `close`       | 角落的关闭按钮   |

## 无障碍

- 请始终设置 `title`，它是对话框的无障碍名称。
- 角落的关闭按钮默认名称为 “Close”，可通过 `closeProps={{ 'aria-label': '关闭' }}` 改为中文。
- 模态对话框打开时，焦点保持在对话框内；关闭后，焦点回到触发元素。

## 注意事项

- `onOk` 只在点击确认按钮时触发。需要处理所有关闭方式时，请使用 `onOpenChange`。
- `okButtonProps` 中的 `onClick` 会取代 `onOk`。
- `titleProps`、`footerProps` 等属性中的 `className` 会取代 `classNames` 中对应的项，而不是合并。`contentProps.className` 还会取代 `className`。
- 可通过 `ConfigProvider` 的 `dialog` 统一设置所有 `Dialog` 的 `className`、`classNames` 和 `size`。
