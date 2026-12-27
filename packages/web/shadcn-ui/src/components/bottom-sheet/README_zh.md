# BottomSheet 底部面板

[English](./README.md) | 简体中文

从屏幕底部滑出的面板，可向下拖拽关闭，适合移动端的操作菜单、筛选和简短表单。基于 [Vaul](https://vaul.emilkowal.ski/) 封装，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`BottomSheet`**：传入 `trigger`、`title`、`description`、`footer`，自动渲染完整结构，适合大多数场景。
- **`BottomSheetRoot` / `BottomSheetTrigger` / `BottomSheetContent`** 等子组件：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import { BottomSheet, BottomSheetClose, Button } from '@skyroc/web-ui';

const Demo = () => (
  <BottomSheet
    description="选择要显示的内容。"
    title="筛选"
    trigger={<Button>打开</Button>}
    footer={
      <>
        <BottomSheetClose>
          <Button variant="outline">取消</Button>
        </BottomSheetClose>
        <Button>应用</Button>
      </>
    }
  >
    <p>筛选项</p>
  </BottomSheet>
);
```

用 `BottomSheetClose` 包裹按钮，点击后会关闭面板。设置 `showClose` 可在顶部角落显示关闭按钮。

### 受控

```tsx
const [open, setOpen] = useState(false);

<BottomSheet
  description="修改后将保存到你的账号。"
  open={open}
  title="编辑资料"
  trigger={<Button>编辑</Button>}
  onOpenChange={setOpen}
>
  <ProfileForm onSuccess={() => setOpen(false)} />
</BottomSheet>;
```

### 长内容

面板高度随内容增长，达到最大高度后不再增加，屏幕顶部会留出一段空白。超出时，拖拽条以下的内容整体滚动，包括头部和页脚。如需让页脚始终可见，请只让自己的内容滚动。

```tsx
<BottomSheet
  description="继续之前请先阅读。"
  footer={<Button>同意</Button>}
  title="服务条款"
  trigger={<Button>查看条款</Button>}
>
  <div className="max-h-[50dvh] overflow-y-auto">{terms}</div>
</BottomSheet>
```

### 停留点

Vaul 按整个屏幕高度计算停留点，因此面板也需要设为全高。

```tsx
<BottomSheet
  classNames={{ content: 'h-full max-h-[97%]' }}
  description="向上拖拽查看更多。"
  snapPoints={[0.5, 1]}
  title="地点"
  trigger={<Button>打开</Button>}
/>
```

### 背景缩放

`shouldScaleBackground` 默认开启，但只有应用最外层元素带有 `data-vaul-drawer-wrapper` 时才会生效。

```tsx
<div
  data-vaul-drawer-wrapper
  className="min-h-screen bg-background"
>
  {children}
</div>
```

### 自定义样式

面板与屏幕同宽，其中的内容居中显示，最大宽度由 `size` 决定。

```tsx
<BottomSheet
  classNames={{
    contentBody: 'max-w-sm',
    footer: 'flex-row justify-end',
    overlay: 'bg-black/40'
  }}
  description="选择要显示的内容。"
  footer={<Button>应用</Button>}
  title="筛选"
  trigger={<Button>打开</Button>}
/>
```

### 组合使用

`BottomSheetContent` 已包含 Portal、遮罩、内容容器和拖拽条。`size` 不通过 context 共享，需要分别传给各部分。

```tsx
<BottomSheetRoot>
  <BottomSheetTrigger asChild>
    <Button>打开</Button>
  </BottomSheetTrigger>
  <BottomSheetContent size="lg">
    <BottomSheetHeader size="lg">
      <BottomSheetTitle size="lg">标题</BottomSheetTitle>
      <BottomSheetDescription size="lg">描述</BottomSheetDescription>
    </BottomSheetHeader>
    <BottomSheetFooter size="lg">
      <BottomSheetClose>
        <Button>完成</Button>
      </BottomSheetClose>
    </BottomSheetFooter>
  </BottomSheetContent>
</BottomSheetRoot>
```

## API

### BottomSheet

同时支持 Vaul Root 的其他属性，如 `modal`、`closeThreshold`、`onDrag`。`ref` 指向面板元素。

| 属性                    | 类型                                            | 默认值  | 说明                                             |
| ----------------------- | ----------------------------------------------- | ------- | ------------------------------------------------ |
| `trigger`               | `ReactNode`                                     | -       | 打开面板的元素，须为单个 React 元素              |
| `title`                 | `ReactNode`                                     | -       | 标题                                             |
| `description`           | `ReactNode`                                     | -       | 标题下方的描述，不传时不渲染                     |
| `children`              | `ReactNode`                                     | -       | 头部与页脚之间的内容                             |
| `footer`                | `ReactNode`                                     | -       | 页脚内容，不传时不渲染                           |
| `showClose`             | `boolean`                                       | `false` | 是否在顶部角落显示关闭按钮                       |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 内容宽度、字号、间距与拖拽条大小                 |
| `open`                  | `boolean`                                       | -       | 打开状态（受控）                                 |
| `defaultOpen`           | `boolean`                                       | `false` | 初始打开状态（非受控）                           |
| `onOpenChange`          | `(open: boolean) => void`                       | -       | 打开状态变化时触发                               |
| `dismissible`           | `boolean`                                       | `true`  | 是否允许通过拖拽、点击外部或按 Escape 关闭       |
| `shouldScaleBackground` | `boolean`                                       | `true`  | 是否缩放面板后方的页面，见上文                   |
| `snapPoints`            | `(number \| string)[]`                          | -       | 面板可停留的高度，0–1 表示比例，也可使用 `px` 值 |
| `activeSnapPoint`       | `number \| string \| null`                      | -       | 当前停留点（受控）                               |
| `setActiveSnapPoint`    | `(snapPoint: number \| string \| null) => void` | -       | 停留点变化时触发                                 |
| `classNames`            | `BottomSheetClassNames`                         | -       | 各 slot 的 class                                 |
| `contentProps`          | `BottomSheetContentProps`                       | -       | 传给 `BottomSheetContent` 的属性                 |
| `headerProps`           | `BottomSheetHeaderProps`                        | -       | 传给 `BottomSheetHeader` 的属性                  |
| `titleProps`            | `BottomSheetTitleProps`                         | -       | 传给 `BottomSheetTitle` 的属性                   |
| `descriptionProps`      | `BottomSheetDescriptionProps`                   | -       | 传给 `BottomSheetDescription` 的属性             |
| `footerProps`           | `BottomSheetFooterProps`                        | -       | 传给 `BottomSheetFooter` 的属性                  |
| `closeProps`            | `BottomSheetCloseProps`                         | -       | 传给 `showClose` 按钮的属性                      |

### 子组件

| 子组件                   | 说明                                        |
| ------------------------ | ------------------------------------------- |
| `BottomSheetRoot`        | Vaul Root，管理打开状态与拖拽               |
| `BottomSheetTrigger`     | 打开面板，使用 `asChild` 可渲染自己的按钮   |
| `BottomSheetContent`     | 面板，已包含 Portal、遮罩、内容容器和拖拽条 |
| `BottomSheetContentBody` | 可滚动的内容容器，决定内容宽度与内边距      |
| `BottomSheetKnob`        | 顶部的拖拽条                                |
| `BottomSheetOverlay`     | 遮罩                                        |
| `BottomSheetHeader`      | 标题与描述的容器                            |
| `BottomSheetTitle`       | 标题                                        |
| `BottomSheetDescription` | 描述                                        |
| `BottomSheetFooter`      | 操作按钮的容器                              |
| `BottomSheetClose`       | 关闭面板，没有 `children` 时渲染为图标按钮  |

### classNames 插槽

| Slot          | 对应元素               |
| ------------- | ---------------------- |
| `overlay`     | 遮罩                   |
| `content`     | 面板                   |
| `contentBody` | 拖拽条下方的可滚动容器 |
| `knob`        | 拖拽条                 |
| `header`      | 标题与描述的容器       |
| `title`       | 标题                   |
| `description` | 描述                   |
| `footer`      | 页脚                   |
| `close`       | `showClose` 按钮       |

## 注意事项

- 请始终设置 `title`，它是面板的无障碍名称。
- `headerProps`、`titleProps`、`descriptionProps`、`footerProps`、`closeProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。`contentProps.className` 会与 `classNames.content` 合并，但 `contentProps.classNames` 会取代 `overlay`、`content`、`contentBody`、`knob` 四项。
- 页脚按钮默认倒序纵向排列，最后一个在最上方。设置 `classNames.footer` 后不再强制使用这种布局，从 `sm` 断点起按钮会横向排列。
- 设置 Vaul 的 `handleOnly` 后，只能通过拖拽条拖动面板。
- 目前只有 `bottom` 方向的样式。需要从其他方向滑出时，请使用 `Drawer`。
