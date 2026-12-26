# Avatar 头像

[English](./README.md) | 简体中文

以圆形图片展示用户或对象，图片不可用时显示回退内容。基于 [Radix UI Avatar](https://www.radix-ui.com/primitives/docs/components/avatar) 封装，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Avatar`**：传入 `src`、`alt`、`fallback`，自动渲染完整结构，适合大多数场景。
- **`AvatarRoot` / `AvatarImage` / `AvatarFallback` / `AvatarBadge`**：需要完全控制结构时，自行组合各部分。

叠放多个头像时，使用 `AvatarGroup` 和 `AvatarGroupCount`。

## 使用

```tsx
import { Avatar } from '@skyroc/web-ui';

const Demo = () => (
  <Avatar
    alt="张三"
    fallback="张"
    src="https://github.com/shadcn.png"
  />
);
```

### 尺寸

| 尺寸  | 头像 | 标记 |
| ----- | ---- | ---- |
| `xs`  | 24px | 6px  |
| `sm`  | 32px | 8px  |
| `md`  | 40px | 10px |
| `lg`  | 48px | 12px |
| `xl`  | 56px | 14px |
| `2xl` | 64px | 16px |

### 回退内容

`fallback` 支持任意节点，如姓名缩写或图标。图片加载期间会显示回退内容，加载失败或没有 `src` 时则一直显示。设置 `delayMs` 可避免图片很快加载完成时回退内容一闪而过。

```tsx
<Avatar
  alt="张三"
  delayMs={600}
  fallback={<User className="size-5" />}
  src="https://example.com/avatar.jpg"
/>
```

### 状态标记

只写 `badge` 时显示圆点，传入节点则显示在标记内。`xs` 和 `sm` 的标记太小，其中的 SVG 图标会被隐藏。标记用于表示状态时，请补充 `role` 和 `aria-label`。

```tsx
<Avatar
  badge
  alt="张三"
  badgeProps={{ 'aria-label': '在线', className: 'bg-success', role: 'img' }}
  fallback="张"
  src="https://github.com/shadcn.png"
/>

<Avatar
  alt="张三"
  badge={<Check />}
  classNames={{ badge: 'bg-info text-info-foreground' }}
  fallback="张"
  size="2xl"
  src="https://github.com/shadcn.png"
/>
```

### 头像组

在 `AvatarGroup` 上设置 `size`，组内所有头像和数量标记都会生效；头像自身的 `size` 优先。头像组不会限制头像数量，未展示的人数需自行计算。

```tsx
<AvatarGroup size="lg">
  <Avatar
    alt="Alice"
    fallback="AL"
    src="https://i.pravatar.cc/150?u=alice"
  />
  <Avatar
    alt="Bob"
    fallback="BO"
    src="https://i.pravatar.cc/150?u=bob"
  />
  <AvatarGroupCount>+5</AvatarGroupCount>
</AvatarGroup>
```

需要查看全部成员时，用 `asChild` 把数量标记渲染为按钮，并作为 `Popover` 的触发器。弹窗内的头像同样会继承头像组的 `size`，需要其他尺寸时请单独设置。

```tsx
<AvatarGroup>
  {users.slice(0, 4).map(user => (
    <Avatar
      alt={user.name}
      fallback={user.name.slice(0, 2)}
      key={user.name}
      src={user.src}
    />
  ))}

  <Popover
    title="全部成员"
    trigger={
      <AvatarGroupCount asChild>
        <button
          aria-label={`查看全部 ${users.length} 位成员`}
          type="button"
        >
          +{users.length - 4}
        </button>
      </AvatarGroupCount>
    }
  >
    {/* 完整名单 */}
  </Popover>
</AvatarGroup>
```

### 自定义样式

各部分的圆角是分别设置的，修改圆角时需要一起改。

```tsx
<Avatar
  alt="张三"
  classNames={{
    fallback: 'rounded-md bg-primary text-primary-foreground',
    image: 'rounded-md',
    root: 'rounded-md'
  }}
  fallback="张"
  src="https://github.com/shadcn.png"
/>
```

### 组合使用

在 `AvatarRoot` 上设置 `size`，回退内容和标记会自动继承。

```tsx
<AvatarRoot size="lg">
  <AvatarImage
    alt="张三"
    src="https://github.com/shadcn.png"
  />
  <AvatarFallback delayMs={600}>张</AvatarFallback>
  <AvatarBadge className="bg-success" />
</AvatarRoot>
```

## API

### Avatar

同时支持原生 `img` 的属性，这些属性会传给图片；`className` 和 `ref` 作用于根元素。

| 属性                    | 类型                                                           | 默认值 | 说明                                                    |
| ----------------------- | -------------------------------------------------------------- | ------ | ------------------------------------------------------- |
| `src`                   | `string`                                                       | -      | 图片地址                                                |
| `alt`                   | `string`                                                       | -      | 替代文本，同时用作回退内容的标签                        |
| `fallback`              | `ReactNode`                                                    | -      | 图片加载完成前显示的内容                                |
| `delayMs`               | `number`                                                       | -      | 延迟显示回退内容的毫秒数                                |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                | `'md'` | 头像、标记与回退文字的尺寸，在 `AvatarGroup` 内默认继承 |
| `badge`                 | `ReactNode`                                                    | -      | 右下角标记，`true` 显示圆点，传入节点则显示在标记内     |
| `onLoadingStatusChange` | `(status: 'idle' \| 'loading' \| 'loaded' \| 'error') => void` | -      | 图片加载状态变化时触发                                  |
| `className`             | `ClassValue`                                                   | -      | 根元素 class，与 `classNames.root` 同时设置时取代后者   |
| `classNames`            | `AvatarUi`                                                     | -      | 各 slot 的 class                                        |
| `rootProps`             | `AvatarRootProps`                                              | -      | 传给 `AvatarRoot` 的属性                                |
| `fallbackProps`         | `AvatarFallbackProps`                                          | -      | 传给 `AvatarFallback` 的属性                            |
| `badgeProps`            | `AvatarBadgeProps`                                             | -      | 传给 `AvatarBadge` 的属性                               |

### 子组件

所有子组件都支持 `className` 和对应元素的原生属性。`size` 只对下表中标明的子组件生效，不传时继承外层的 `AvatarRoot` 或 `AvatarGroup`。

| 子组件             | 元素   | `size` | 说明                                   |
| ------------------ | ------ | ------ | -------------------------------------- |
| `AvatarRoot`       | `span` | 是     | 最外层容器，决定头像尺寸               |
| `AvatarImage`      | `img`  | 否     | 图片，还支持 `onLoadingStatusChange`   |
| `AvatarFallback`   | `span` | 是     | 回退内容，还支持 `delayMs`             |
| `AvatarBadge`      | `span` | 是     | 右下角标记                             |
| `AvatarGroup`      | `div`  | 是     | 叠放头像，并为每个头像添加描边         |
| `AvatarGroupCount` | `div`  | 是     | 头像组末尾的圆形标记，显示未展示的人数 |

`AvatarGroupCount` 还支持 `asChild`，可渲染为子元素，如 `button`。

### classNames 插槽

| Slot       | 对应元素   |
| ---------- | ---------- |
| `root`     | 最外层容器 |
| `image`    | 图片       |
| `fallback` | 回退内容   |
| `badge`    | 状态标记   |

`AvatarUi` 中还有 `group` 和 `groupCount`，但对 `Avatar` 不生效。请直接在 `AvatarGroup` 和 `AvatarGroupCount` 上设置 `className`。

## 注意事项

- `rootProps`、`fallbackProps`、`badgeProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 图片加载完成后才会渲染 `img`。在此之前，`Avatar` 会给回退内容加上 `role="img"`，并用 `alt` 作为标签。自行组合时，需要在 `AvatarFallback` 上补充这些属性。
- `AvatarGroup` 设置了 `size` 时，优先于 `ConfigProvider` 中的 `size`。
- 根元素不会裁切内容，否则标记会被切掉。
