# Attachment 附件

[English](./README.md) | 简体中文

展示文件的图标或预览图、名称、详情、上传状态和操作按钮。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Attachment`**：传入 `media`、`title`、`description`、`actions`，自动渲染完整结构，适合大多数场景。
- **`AttachmentRoot` / `AttachmentMedia` / `AttachmentContent` / `AttachmentTitle` / `AttachmentDescription` / `AttachmentActions` / `AttachmentAction` / `AttachmentTrigger`**：需要完全控制结构时，自行组合各部分。

`AttachmentGroup` 在两种用法中都可使用。

## 使用

```tsx
import { Attachment } from '@skyroc/web-ui';
import { FileText, X } from 'lucide-react';

const Demo = () => (
  <Attachment
    actions={[
      {
        'aria-label': '移除 report.pdf',
        children: <X />,
        onClick: () => console.log('remove')
      }
    ]}
    description="PDF · 2.4 MB"
    media={<FileText />}
    title="report.pdf"
  />
);
```

`actions` 的每一项都是一个 `AttachmentAction` 的属性，图标写在 `children` 中。列表会变化时，请为每一项设置 `key`。需要放置按钮以外的内容时，可自行组合各部分，或使用 `children`。

### 状态

`state` 只改变外观。`Attachment` 不负责上传文件，也不跟踪进度，对应的图标和文案需要自行传入。

| 状态         | 外观                     |
| ------------ | ------------------------ |
| `idle`       | 虚线边框                 |
| `uploading`  | 标题闪烁，图片预览变淡   |
| `processing` | 与 `uploading` 相同      |
| `error`      | 使用危险色，图片预览变淡 |
| `done`       | 正常外观（默认）         |

```tsx
<Attachment
  description="上传中 · 64%"
  media={<Spinner aria-hidden />}
  state="uploading"
  title="design.zip"
/>
```

### 图片预览

设置 `mediaVariant="image"` 可让图片铺满媒体区域，`img` 必须是媒体元素的直接子元素。设置 `orientation="vertical"` 可显示为纵向卡片，操作按钮位于顶部角落。

```tsx
<Attachment
  description="JPG · 820 KB"
  media={
    <img
      alt="共享办公区"
      src="/studio.jpg"
    />
  }
  mediaVariant="image"
  orientation="vertical"
  title="studio.jpg"
/>
```

### 整卡点击

传入 `triggerProps` 后，会有一个不可见的按钮覆盖整张卡片。操作按钮位于其上层，仍可单独点击。

```tsx
<Attachment
  media={<FileText />}
  title="notes.txt"
  triggerProps={{
    'aria-label': '预览 notes.txt',
    onClick: () => setOpen(true)
  }}
/>
```

需要打开链接时，在 `children` 中放置带 `asChild` 的 `AttachmentTrigger`：

```tsx
<Attachment
  media={<FileText />}
  title="report.pdf"
>
  <AttachmentTrigger asChild>
    <a
      aria-label="在新标签页打开 report.pdf"
      href="/report.pdf"
      rel="noreferrer"
      target="_blank"
    />
  </AttachmentTrigger>
</Attachment>
```

### 附件组

`AttachmentGroup` 将多个附件排成一行，可横向滚动。滚动条默认隐藏，需添加 `tabIndex={0}` 以支持键盘滚动。

```tsx
<AttachmentGroup
  aria-label="项目附件"
  items={[
    { media: <FileText />, title: 'brief.pdf' },
    { media: <FileSpreadsheet />, title: 'customers.csv' }
  ]}
  role="group"
  tabIndex={0}
/>
```

`items` 的每一项都是一个 `Attachment` 的属性。列表会变化时，请为每一项设置 `key`。`children` 渲染在 `items` 之后，因此也可以直接用 JSX 编写附件。

### 自定义样式

```tsx
<Attachment
  classNames={{
    media: 'bg-primary/10 text-primary',
    root: 'w-full',
    title: 'font-semibold'
  }}
  description="PDF · 2.4 MB"
  media={<FileText />}
  title="report.pdf"
/>
```

### 组合使用

`state` 和 `orientation` 只需设置在 `AttachmentRoot` 上，其他部分会随之变化。`size` 不会共享，需要分别传给 Root、Media 和 Description。

```tsx
<AttachmentRoot
  size="lg"
  state="error"
>
  <AttachmentMedia size="lg">
    <CircleAlert />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>budget.xlsx</AttachmentTitle>
    <AttachmentDescription size="lg">文件超过 10 MB</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction aria-label="重新上传 budget.xlsx">
      <RotateCw />
    </AttachmentAction>
  </AttachmentActions>
</AttachmentRoot>
```

## API

### Attachment

同时支持原生 `div` 的属性，其中 `title` 的类型为 `ReactNode`。

| 属性               | 类型                                                         | 默认值         | 说明                                                  |
| ------------------ | ------------------------------------------------------------ | -------------- | ----------------------------------------------------- |
| `media`            | `ReactNode`                                                  | -              | 文件图标、加载指示器或图片预览                        |
| `mediaVariant`     | `'icon' \| 'image'`                                          | `'icon'`       | 媒体类型                                              |
| `title`            | `ReactNode`                                                  | -              | 主要文本，通常为文件名，过长时截断                    |
| `description`      | `ReactNode`                                                  | -              | 标题下方的文本，如文件大小、上传进度，过长时截断      |
| `actions`          | `AttachmentActionProps[]`                                    | -              | 操作按钮，每一项为一个 `AttachmentAction` 的属性      |
| `children`         | `ReactNode`                                                  | -              | 操作按钮之后的额外内容                                |
| `state`            | `'idle' \| 'uploading' \| 'processing' \| 'error' \| 'done'` | `'done'`       | 上传状态                                              |
| `orientation`      | `'horizontal' \| 'vertical'`                                 | `'horizontal'` | 布局方向                                              |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`              | `'md'`         | 字号、媒体区域尺寸与间距                              |
| `className`        | `ClassValue`                                                 | -              | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`       | `AttachmentClassNames`                                       | -              | 各 slot 的 class                                      |
| `mediaProps`       | `AttachmentMediaProps`                                       | -              | 传给 `AttachmentMedia` 的属性                         |
| `contentProps`     | `AttachmentContentProps`                                     | -              | 传给 `AttachmentContent` 的属性                       |
| `titleProps`       | `AttachmentTitleProps`                                       | -              | 传给 `AttachmentTitle` 的属性                         |
| `descriptionProps` | `AttachmentDescriptionProps`                                 | -              | 传给 `AttachmentDescription` 的属性                   |
| `actionsProps`     | `AttachmentActionsProps`                                     | -              | 传给 `AttachmentActions` 的属性                       |
| `triggerProps`     | `AttachmentTriggerProps`                                     | -              | 传给 `AttachmentTrigger` 的属性，设置后才会渲染该部分 |

### AttachmentAction

支持 `Button` 的所有属性，默认值如下：

| 属性      | 默认值     |
| --------- | ---------- |
| `variant` | `'ghost'`  |
| `color`   | `'accent'` |
| `size`    | `'xs'`     |
| `shape`   | `'square'` |
| `shadow`  | `'none'`   |
| `type`    | `'button'` |

### AttachmentTrigger

同时支持原生 `button` 的属性。

| 属性      | 类型      | 默认值  | 说明                          |
| --------- | --------- | ------- | ----------------------------- |
| `asChild` | `boolean` | `false` | 渲染为子元素，而不是 `button` |

### AttachmentGroup

同时支持原生 `div` 的属性。

| 属性       | 类型                | 默认值 | 说明                                           |
| ---------- | ------------------- | ------ | ---------------------------------------------- |
| `items`    | `AttachmentProps[]` | -      | 要渲染的附件，每一项为一个 `Attachment` 的属性 |
| `children` | `ReactNode`         | -      | `items` 之后的额外内容                         |

### 其他子组件

其他子组件支持对应元素的原生属性以及 `className`：`AttachmentTitle` 和 `AttachmentDescription` 为 `span`，其余为 `div`。`AttachmentRoot` 还支持 `state`、`orientation` 和 `size`，`AttachmentMedia` 还支持 `variant`（`'icon' | 'image'`）和 `size`，`AttachmentDescription` 还支持 `size`。

### classNames 插槽

| Slot          | 对应元素               |
| ------------- | ---------------------- |
| `root`        | 最外层卡片             |
| `media`       | 图标或图片区域         |
| `content`     | 标题与描述的外层容器   |
| `title`       | 标题                   |
| `description` | 描述                   |
| `actions`     | 操作按钮的外层容器     |
| `action`      | 每个操作按钮           |
| `trigger`     | 覆盖整张卡片的透明按钮 |

## 注意事项

- `actions` 各项以及 `mediaProps`、`contentProps`、`titleProps`、`descriptionProps`、`actionsProps`、`triggerProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- `AttachmentAction` 通常只包含图标，`AttachmentTrigger` 没有可见文本，两者都需要设置 `aria-label`。
- 状态变化不会被屏幕阅读器播报。请在 `description` 中说明当前状态，需要播报时自行添加 live region。
- `size` 不影响 `AttachmentAction`，需要单独设置它的 `size`。
