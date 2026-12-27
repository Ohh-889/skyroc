# Carousel 轮播

[English](./README.md) | 简体中文

展示一组可切换的内容，支持拖动、按钮和方向键操作。基于 [Embla Carousel](https://www.embla-carousel.com) 封装，使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Carousel`**：传入轮播内容，自动渲染包括前后按钮在内的完整结构，适合大多数场景。
- **`CarouselRoot` / `CarouselContent` / `CarouselItem` / `CarouselPrevious` / `CarouselNext`**：需要完全控制结构时，自行组合各部分。

## 使用

设置 `counts`，并传入按索引渲染每一项的函数，索引从 0 开始。

```tsx
import { Card, Carousel } from '@skyroc/web-ui';

const Demo = () => (
  <div className="px-12">
    <Carousel
      aria-label="精选内容"
      counts={5}
      opts={{ loop: true }}
    >
      {index => <Card>第 {index + 1} 张</Card>}
    </Carousel>
  </div>
);
```

前后按钮位于轮播区域之外，需要在两侧预留空间。

### 数组内容

`children` 也可以是数组，每个元素渲染为一项，此时无需设置 `counts`。

```tsx
<Carousel opts={{ loop: true }}>
  {photos.map(photo => (
    <img
      alt={photo.alt}
      key={photo.src}
      src={photo.src}
    />
  ))}
</Carousel>
```

### 同时显示多项

每一项默认占满整个宽度。通过 `classNames.item` 设置 `basis`，可同时显示多项。

```tsx
<Carousel
  classNames={{ item: 'md:basis-1/2 lg:basis-1/3' }}
  counts={9}
  opts={{ align: 'start', loop: true }}
>
  {index => <Card>{index + 1}</Card>}
</Carousel>
```

### 纵向

纵向轮播需要通过 `classNames.content` 设置固定高度。按钮会移到上下两侧，并改用上下方向键切换。

```tsx
<div className="py-12">
  <Carousel
    classNames={{ content: 'h-[200px]', item: 'basis-1/2' }}
    counts={10}
    opts={{ loop: true }}
    orientation="vertical"
  >
    {index => <Card className="size-full">{index + 1}</Card>}
  </Carousel>
</div>
```

### 插件

通过 `plugins` 传入 [Embla 插件](https://www.embla-carousel.com/plugins/)。插件需要单独安装，如自动播放使用 `embla-carousel-autoplay`。

```tsx
import Autoplay from 'embla-carousel-autoplay';

<Carousel
  counts={5}
  opts={{ loop: true }}
  plugins={[Autoplay({ delay: 2000 })]}
>
  {index => <Card>{index + 1}</Card>}
</Carousel>;
```

### 外部控制

`setApi` 会接收 Embla 实例，可用于跳转到指定项或监听切换。全部方法见 [Embla API](https://www.embla-carousel.com/api/methods/)。

```tsx
import type { CarouselApi } from '@skyroc/web-ui';
import { Button, Card, Carousel } from '@skyroc/web-ui';
import { useEffect, useState } from 'react';

const Demo = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return undefined;

    const update = () => setCurrent(api.selectedScrollSnap());

    api.on('select', update);

    return () => {
      api.off('select', update);
    };
  }, [api]);

  return (
    <div className="px-12">
      <Carousel
        counts={5}
        opts={{ loop: true }}
        setApi={setApi}
      >
        {index => <Card>{index + 1}</Card>}
      </Carousel>

      <p>第 {current + 1} 张，共 5 张</p>
      <Button onClick={() => api?.scrollTo(0)}>回到第一张</Button>
    </div>
  );
};
```

### 尺寸

`size` 控制各项间距、按钮的大小与位置，以及字号。按钮偏移指按钮向轮播区域外偏移的距离。

| 尺寸  | 间距 | 按钮偏移 | 字号 |
| ----- | ---- | -------- | ---- |
| `xs`  | 12px | 40px     | 10px |
| `sm`  | 14px | 44px     | 12px |
| `md`  | 16px | 48px     | 14px |
| `lg`  | 18px | 52px     | 16px |
| `xl`  | 20px | 56px     | 18px |
| `2xl` | 24px | 64px     | 20px |

不设置 `size` 时，间距和按钮与 `md` 相同，字号继承父元素。

### 自定义结构

自行组合各部分可调整布局，例如将按钮放到内容下方。

```tsx
<CarouselRoot
  aria-label="精选内容"
  opts={{ loop: true }}
>
  <CarouselContent>
    <CarouselItem>一</CarouselItem>
    <CarouselItem>二</CarouselItem>
    <CarouselItem>三</CarouselItem>
  </CarouselContent>

  <div className="mt-4 flex justify-center gap-2">
    <CarouselPrevious className="static translate-y-0" />
    <CarouselNext className="static translate-y-0" />
  </div>
</CarouselRoot>
```

`CarouselRoot` 的 `size` 只影响自身字号，自行组合时需要为各部分分别设置。

## API

### Carousel

其余原生 `div` 属性会传给根元素。

| 属性            | 类型                                            | 默认值         | 说明                                                      |
| --------------- | ----------------------------------------------- | -------------- | --------------------------------------------------------- |
| `children`      | `((index: number) => ReactNode) \| ReactNode[]` | -              | 渲染每一项的函数，或由各项组成的数组                      |
| `counts`        | `number`                                        | -              | 项数，传入函数时必填，传入数组时默认为数组长度            |
| `orientation`   | `'horizontal' \| 'vertical'`                    | `'horizontal'` | 滚动方向                                                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -              | 间距、按钮大小与位置、字号                                |
| `opts`          | `CarouselOptions`                               | -              | [Embla 配置](https://www.embla-carousel.com/api/options/) |
| `plugins`       | `CarouselPlugin`                                | -              | Embla 插件数组                                            |
| `setApi`        | `(api: CarouselApi) => void`                    | -              | Embla 实例就绪后，通过它接收实例                          |
| `dir`           | `string`                                        | -              | `'ltr'` 或 `'rtl'`，不设置时跟随 `ConfigProvider`         |
| `className`     | `ClassValue`                                    | -              | 根元素 class，会取代 `classNames.root`                    |
| `classNames`    | `CarouselUi`                                    | -              | 各插槽的 class                                            |
| `contentProps`  | `CarouselContentProps`                          | -              | 传给 `CarouselContent` 的属性                             |
| `itemProps`     | `CarouselItemProps`                             | -              | 传给每个 `CarouselItem` 的属性                            |
| `previousProps` | `ButtonProps`                                   | -              | 传给 `CarouselPrevious` 的属性                            |
| `nextProps`     | `ButtonProps`                                   | -              | 传给 `CarouselNext` 的属性                                |

### 子组件

所有子组件都支持 `className` 和 `size`。

| 子组件             | 元素     | 额外属性                                                                  |
| ------------------ | -------- | ------------------------------------------------------------------------- |
| `CarouselRoot`     | `div`    | `orientation`、`opts`、`plugins`、`setApi`                                |
| `CarouselContent`  | `div`    | `classNames`（`content`、`contentWrapper`），`className` 作用于外层容器   |
| `CarouselItem`     | `div`    | -                                                                         |
| `CarouselPrevious` | `button` | `Button` 的所有属性，`shape` 默认为 `'circle'`，`variant` 默认为 `'pure'` |
| `CarouselNext`     | `button` | 与 `CarouselPrevious` 相同                                                |

### classNames 插槽

| Slot             | 对应元素                   |
| ---------------- | -------------------------- |
| `root`           | 最外层容器                 |
| `contentWrapper` | 可视区域，超出部分会被裁剪 |
| `content`        | 可视区域内排列各项的轨道   |
| `item`           | 每一项                     |
| `previous`       | 上一项按钮                 |
| `next`           | 下一项按钮                 |

## 无障碍

- 根元素的角色为 `region`，默认没有名称，请设置 `aria-label` 描述内容。
- 根元素可获得焦点，按左右方向键切换，纵向时使用上下方向键。RTL 下左右方向键互换。
- 前后按钮的默认名称为 "Previous slide" 和 "Next slide"。如需翻译，请在 `previousProps` 和 `nextProps` 中设置 `aria-label`。`children` 为文字时，直接以该文字作为名称。

## 注意事项

- 滚动方向请通过 `orientation` 设置，`opts.axis` 不生效。
- 各项的间距由每一项的内边距实现。如需调整，请同时覆盖两个插槽，如 `classNames={{ content: '-ms-2', item: 'ps-2' }}`。
- 在 `previousProps` 或 `nextProps` 中传入 `onClick` 会取代默认的切换行为。如需响应切换，请通过 `setApi` 监听 `select` 事件。
- `contentProps`、`itemProps`、`previousProps`、`nextProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 轮播项内部元素的方向键也会被捕获，因此在其中的输入框里，无法用滚动方向上的方向键移动光标。
- 可通过 `ConfigProvider` 的 `carousel` 统一设置所有轮播的 `classNames` 和 `orientation`。
