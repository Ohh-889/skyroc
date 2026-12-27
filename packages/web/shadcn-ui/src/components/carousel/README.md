# Carousel

English | [简体中文](./README_zh.md)

Displays a set of slides that can be browsed by dragging, with buttons or with the arrow keys. Built on [Embla Carousel](https://www.embla-carousel.com) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Carousel`**: pass the slides and it renders the full structure, including both buttons. Suits most cases.
- **`CarouselRoot` / `CarouselContent` / `CarouselItem` / `CarouselPrevious` / `CarouselNext`**: compose the parts yourself when you need full control over the structure.

## Usage

Set `counts` and pass a function that renders each slide by index, starting from 0.

```tsx
import { Card, Carousel } from '@skyroc/web-ui';

const Demo = () => (
  <div className="px-12">
    <Carousel
      aria-label="Featured"
      counts={5}
      opts={{ loop: true }}
    >
      {index => <Card>Slide {index + 1}</Card>}
    </Carousel>
  </div>
);
```

The buttons sit outside the carousel, so leave room for them on both sides.

### Array of slides

`children` can also be an array, with each element rendered as one slide. `counts` is not needed.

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

### Multiple slides per view

Each slide takes the full width by default. Set its `basis` through `classNames.item` to show several at once.

```tsx
<Carousel
  classNames={{ item: 'md:basis-1/2 lg:basis-1/3' }}
  counts={9}
  opts={{ align: 'start', loop: true }}
>
  {index => <Card>{index + 1}</Card>}
</Carousel>
```

### Vertical

A vertical carousel needs a fixed height on `classNames.content`. The buttons move above and below it, and the up and down arrow keys are used instead.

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

### Plugins

Pass [Embla plugins](https://www.embla-carousel.com/plugins/) to `plugins`. Each plugin is installed separately, such as `embla-carousel-autoplay` for autoplay.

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

### Controlling from outside

`setApi` receives the Embla instance, which can scroll to a slide or listen for changes. See the [Embla API](https://www.embla-carousel.com/api/methods/) for all methods.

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

      <p>Slide {current + 1} of 5</p>
      <Button onClick={() => api?.scrollTo(0)}>Back to first</Button>
    </div>
  );
};
```

### Sizes

`size` sets the space between slides, the size and position of the buttons, and the text size. Offset is how far each button is placed outside the carousel.

| Size  | Spacing | Button offset | Text |
| ----- | ------- | ------------- | ---- |
| `xs`  | 12px    | 40px          | 10px |
| `sm`  | 14px    | 44px          | 12px |
| `md`  | 16px    | 48px          | 14px |
| `lg`  | 18px    | 52px          | 16px |
| `xl`  | 20px    | 56px          | 18px |
| `2xl` | 24px    | 64px          | 20px |

Without `size`, spacing and buttons match `md`, and the text size is inherited.

### Custom structure

Compose the parts to change the layout, for example to place the buttons below the slides.

```tsx
<CarouselRoot
  aria-label="Featured"
  opts={{ loop: true }}
>
  <CarouselContent>
    <CarouselItem>One</CarouselItem>
    <CarouselItem>Two</CarouselItem>
    <CarouselItem>Three</CarouselItem>
  </CarouselContent>

  <div className="mt-4 flex justify-center gap-2">
    <CarouselPrevious className="static translate-y-0" />
    <CarouselNext className="static translate-y-0" />
  </div>
</CarouselRoot>
```

`size` on `CarouselRoot` only affects its text size. Set it on each part as well when composing.

## API

### Carousel

Other native `div` attributes are passed to the root element.

| Prop            | Type                                            | Default        | Description                                                       |
| --------------- | ----------------------------------------------- | -------------- | ----------------------------------------------------------------- |
| `children`      | `((index: number) => ReactNode) \| ReactNode[]` | -              | Function that renders each slide, or an array of slides           |
| `counts`        | `number`                                        | -              | Number of slides; required with a function, else the array length |
| `orientation`   | `'horizontal' \| 'vertical'`                    | `'horizontal'` | Scroll direction                                                  |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -              | Spacing, button size and position, and text size                  |
| `opts`          | `CarouselOptions`                               | -              | [Embla options](https://www.embla-carousel.com/api/options/)      |
| `plugins`       | `CarouselPlugin`                                | -              | Array of Embla plugins                                            |
| `setApi`        | `(api: CarouselApi) => void`                    | -              | Receives the Embla instance once it is ready                      |
| `dir`           | `string`                                        | -              | `'ltr'` or `'rtl'`; follows `ConfigProvider` if not set           |
| `className`     | `ClassValue`                                    | -              | Root class; replaces `classNames.root`                            |
| `classNames`    | `CarouselUi`                                    | -              | Class for each slot                                               |
| `contentProps`  | `CarouselContentProps`                          | -              | Props for `CarouselContent`                                       |
| `itemProps`     | `CarouselItemProps`                             | -              | Props for every `CarouselItem`                                    |
| `previousProps` | `ButtonProps`                                   | -              | Props for `CarouselPrevious`                                      |
| `nextProps`     | `ButtonProps`                                   | -              | Props for `CarouselNext`                                          |

### Parts

All parts accept `className` and `size`.

| Part               | Element  | Additional props                                                                       |
| ------------------ | -------- | -------------------------------------------------------------------------------------- |
| `CarouselRoot`     | `div`    | `orientation`, `opts`, `plugins`, `setApi`                                             |
| `CarouselContent`  | `div`    | `classNames` (`content`, `contentWrapper`); `className` applies to the outer container |
| `CarouselItem`     | `div`    | -                                                                                      |
| `CarouselPrevious` | `button` | All `Button` props; `shape` defaults to `'circle'` and `variant` to `'pure'`           |
| `CarouselNext`     | `button` | Same as `CarouselPrevious`                                                             |

### classNames slots

| Slot             | Element                                    |
| ---------------- | ------------------------------------------ |
| `root`           | Outermost container                        |
| `contentWrapper` | Visible area that clips the slides         |
| `content`        | Track holding the slides, inside that area |
| `item`           | Each slide                                 |
| `previous`       | Previous button                            |
| `next`           | Next button                                |

## Accessibility

- The root is a `region` with no name by default. Set `aria-label` to describe the content.
- The root can be focused. The left and right arrow keys change slides, or up and down when vertical. In RTL, left and right are swapped.
- The buttons are named "Previous slide" and "Next slide". To translate them, set `aria-label` through `previousProps` and `nextProps`. Text passed as `children` is used as the name instead.

## Notes

- Set the direction through `orientation`; `opts.axis` is ignored.
- Spacing between slides is padding on each slide. To change it, override both slots, for example `classNames={{ content: '-ms-2', item: 'ps-2' }}`.
- `onClick` in `previousProps` or `nextProps` replaces the default scrolling. To react to slide changes, listen for `select` through `setApi`.
- `className` in `contentProps`, `itemProps`, `previousProps` and `nextProps` replaces the matching `classNames` entry instead of merging with it.
- Arrow keys are also captured from elements inside slides, so they do not move the cursor in a text input along the scroll direction.
- `ConfigProvider` can set `classNames` and `orientation` for all carousels through `carousel`.
