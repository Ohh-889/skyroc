# AlertDialog 确认对话框

[English](./README.md) | 简体中文

用于在删除数据等重要操作前，要求用户明确确认的模态对话框。基于 [Radix UI Alert Dialog](https://www.radix-ui.com/primitives/docs/components/alert-dialog) 构建，使用 `tailwind-variants` 管理样式。

点击外部不会关闭，按 Escape 会关闭。展示通用内容请使用 `Dialog`。

## 使用

```tsx
import { AlertDialog, Button } from '@skyroc/web-ui';

const Demo = () => (
  <AlertDialog
    cancelText="保留"
    description="此操作无法撤销。"
    okButtonProps={{ color: 'destructive' }}
    okText="删除"
    title="删除项目？"
    trigger={<Button color="destructive">删除</Button>}
    type="destructive"
    onOk={() => deleteProject()}
  />
);
```

`type` 只决定图标，按钮颜色需通过 `okButtonProps` 设置。

### 异步确认

点击确认按钮后对话框会关闭。如需等待请求完成再关闭，可在 `onOk` 中调用 `event.preventDefault()`，并自行控制 `open`。

```tsx
const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

const handleOk = async (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
  setLoading(true);

  try {
    await deleteProject();
    setOpen(false);
  } finally {
    setLoading(false);
  }
};

<AlertDialog
  description="此操作无法撤销。"
  okButtonProps={{ loading }}
  open={open}
  title="删除项目？"
  trigger={<Button>删除</Button>}
  onOk={handleOk}
  onOpenChange={setOpen}
/>;
```

### 图标与媒体

`icon` 属于标题的一部分；`media` 带有独立的浅色背景块，适合较大的图标或插图。

```tsx
<AlertDialog
  description="项目将被永久删除。"
  media={<Trash2 />}
  mediaProps={{ className: 'bg-destructive/10 text-destructive' }}
  title="删除项目？"
  trigger={<Button>删除</Button>}
/>
```

### 组合使用

本包没有导出 Root、Trigger 和 Portal，需从 `radix-ui` 引入。`size` 不通过 context 共享，需要分别传给各部分。

```tsx
import { Portal, Root, Trigger } from 'radix-ui/alert-dialog';

<Root>
  <Trigger asChild>
    <Button>打开</Button>
  </Trigger>
  <Portal>
    <AlertDialogOverlay />
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>标题</AlertDialogTitle>
        <AlertDialogDescription>描述</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>取消</AlertDialogCancel>
        <AlertDialogAction>确定</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </Portal>
</Root>;
```

## API

### AlertDialog

同时支持 Radix Alert Dialog Content 的其他属性，如 `onEscapeKeyDown`。

| 属性                                                                                                               | 类型                                                | 默认值          | 说明                                                       |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------- | ---------------------------------------------------------- |
| `trigger`                                                                                                          | `ReactNode`                                         | -               | 打开对话框的元素，须为单个 React 元素                      |
| `title`                                                                                                            | `ReactNode`                                         | -               | 标题                                                       |
| `description`                                                                                                      | `string`                                            | 必填            | 标题下方的描述                                             |
| `children`                                                                                                         | `ReactNode`                                         | -               | 头部与页脚之间的内容                                       |
| `type`                                                                                                             | `'destructive' \| 'info' \| 'success' \| 'warning'` | -               | 决定内置图标                                               |
| `icon`                                                                                                             | `ReactNode`                                         | -               | 标题旁的图标，会替换 `type` 的内置图标                     |
| `media`                                                                                                            | `ReactNode`                                         | -               | 单独成块的大图标或插图                                     |
| `size`                                                                                                             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`     | `'md'`          | 宽度、字号与间距                                           |
| `open`                                                                                                             | `boolean`                                           | -               | 打开状态（受控）                                           |
| `defaultOpen`                                                                                                      | `boolean`                                           | `false`         | 初始打开状态（非受控）                                     |
| `onOpenChange`                                                                                                     | `(open: boolean) => void`                           | -               | 打开状态变化时触发                                         |
| `okText`                                                                                                           | `ReactNode`                                         | `'OK'`          | 确认按钮文本                                               |
| `cancelText`                                                                                                       | `ReactNode`                                         | `'Cancel'`      | 取消按钮文本                                               |
| `showCancel`                                                                                                       | `boolean`                                           | `true`          | 是否显示取消按钮                                           |
| `onOk`                                                                                                             | `(e: React.MouseEvent<HTMLButtonElement>) => void`  | -               | 点击确认按钮时触发                                         |
| `onCancel`                                                                                                         | `(e: React.MouseEvent<HTMLButtonElement>) => void`  | -               | 点击取消按钮时触发                                         |
| `footer`                                                                                                           | `ReactNode \| null \| false`                        | -               | 替换默认按钮，设为 `null` 或 `false` 时隐藏页脚            |
| `className`                                                                                                        | `ClassValue`                                        | -               | 内容容器 class，与 `classNames.content` 同时设置时取代后者 |
| `classNames`                                                                                                       | `AlertDialogClassNames`                             | -               | 各 slot 的 class                                           |
| `okButtonProps` / `cancelButtonProps`                                                                              | `ButtonProps`                                       | -               | 传给默认按钮的属性                                         |
| `overlayProps` / `contentProps` / `headerProps` / `mediaProps` / `titleProps` / `descriptionProps` / `footerProps` | 对应子组件的属性                                    | -               | 传给对应子组件的属性                                       |
| `container`                                                                                                        | `Element \| DocumentFragment \| null`               | `document.body` | Portal 挂载容器                                            |
| `disabledPortal`                                                                                                   | `boolean`                                           | `false`         | 不使用 Portal，在当前位置渲染                              |
| `forceMount` / `forceMountPortal` / `forceMountOverlay`                                                            | `true`                                              | -               | 关闭时仍保持内容、Portal 或遮罩层挂载                      |

### classNames 插槽

| Slot          | 对应元素                 |
| ------------- | ------------------------ |
| `overlay`     | 遮罩层                   |
| `content`     | 对话框容器               |
| `header`      | 媒体、标题与描述的容器   |
| `media`       | `media` 的外层容器       |
| `title`       | 标题                     |
| `icon`        | 标题旁的内置或自定义图标 |
| `description` | 描述                     |
| `footer`      | 按钮区域                 |

## 注意事项

- 按 Escape 关闭时不会触发 `onCancel`。需要处理所有关闭方式时，请使用 `onOpenChange`。
- `okButtonProps`、`cancelButtonProps` 中的 `onClick` 会取代 `onOk`、`onCancel`。
- 自定义 `footer` 中的普通按钮不会自动关闭对话框，请使用 `AlertDialogAction`、`AlertDialogCancel`，或自行控制 `open`。
- `titleProps`、`contentProps` 等属性中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
