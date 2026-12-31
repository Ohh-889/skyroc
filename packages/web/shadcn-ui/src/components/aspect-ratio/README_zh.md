# AspectRatio 宽高比

[English](./README.md) | 简体中文

让内容保持固定的宽高比。宽度跟随父元素，高度据此计算。基于 [Radix UI Aspect Ratio](https://www.radix-ui.com/primitives/docs/components/aspect-ratio) 封装。

## 使用

让内容填满容器，并使用 `object-cover`，使图片被裁剪而不是拉伸。

```tsx
import { AspectRatio } from '@skyroc/web-ui';

const Demo = () => (
  <div className="w-80">
    <AspectRatio
      className="overflow-hidden rounded-md"
      ratio={16 / 9}
    >
      <img
        alt="山间湖泊"
        className="size-full object-cover"
        src="/lake.jpg"
      />
    </AspectRatio>
  </div>
);
```

### 视频

```tsx
<AspectRatio ratio={16 / 9}>
  <iframe
    allowFullScreen
    className="size-full"
    src="https://www.youtube.com/embed/VIDEO_ID"
    title="产品介绍"
  />
</AspectRatio>
```

## API

### AspectRatio

同时支持其他原生 `<div>` 属性，`ref` 指向放置内容的内层 `<div>`。

| 属性        | 类型         | 默认值 | 说明             |
| ----------- | ------------ | ------ | ---------------- |
| `ratio`     | `number`     | `1`    | 宽度除以高度的值 |
| `className` | `ClassValue` | -      | 内层容器的 class |

## 无障碍

- 容器没有角色。请为图片设置 `alt`，为 iframe 设置 `title`。

## 注意事项

- 内容不会自动调整大小，请为其添加 `size-full`。
- 外层元素始终占满父元素的宽度，`className` 也不作用于它，请在父元素上设置宽度。在横向 flex 布局中，该父元素同样需要有自己的宽度。
- 容器使用绝对定位，因此 `style` 中的 `position`、`top`、`right`、`bottom`、`left` 会被覆盖，过高的内容会溢出，需要时请添加 `overflow-hidden` 或 `overflow-auto`。
- `ConfigProvider` 的 `aspectRatio` 只能统一设置所有 `AspectRatio` 的 `className`。
