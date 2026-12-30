# Slider 滑块

[English](./README.md) | 简体中文

在轨道上拖动来选择一个值或一段范围，如音量、价格区间。基于 [Radix UI Slider](https://www.radix-ui.com/primitives/docs/components/slider) 封装，使用 `tailwind-variants` 管理样式。

需要输入精确数值时，请使用 [`NumberInput`](../number-input)；只展示进度、不需要交互时，请使用 [`Progress`](../progress)。

## 使用

```tsx
import { Slider } from '@skyroc/web-ui';

const Demo = () => (
  <Slider
    defaultValue={[40]}
    thumbProps={{ 'aria-label': '音量' }}
  />
);
```

值始终是数组，只有一个滑块时也是如此。组件宽度撑满容器。不传值时，默认在 `min` 处显示一个滑块。

### 受控

拖动过程中会持续触发 `onValueChange`。如果只需在操作结束后处理，例如发送请求，请使用 `onValueCommit`。

```tsx
const [value, setValue] = useState([35]);

<Slider
  thumbProps={{ 'aria-label': '音量' }}
  value={value}
  onValueChange={setValue}
  onValueCommit={save}
/>;
```

### 范围选择

数组中有几个数字，就渲染几个滑块。请按从小到大的顺序传入。

```tsx
<Slider
  defaultValue={[25, 75]}
  minStepsBetweenThumbs={1}
  step={5}
/>
```

`minStepsBetweenThumbs` 设置滑块之间的最小间隔，单位是步数。值为 `1`、`step` 为 `5` 时，两个值至少相差 5。

### 纵向

高度撑满容器，最小为 160px。

```tsx
<div className="h-60">
  <Slider
    defaultValue={[60]}
    orientation="vertical"
    thumbProps={{ 'aria-label': '音量' }}
  />
</div>
```

### 禁用

```tsx
<Slider
  disabled
  defaultValue={[40]}
  thumbProps={{ 'aria-label': '音量' }}
/>
```

### 在表单中使用

放在 `FormField` 中时，需设置 `trigger="onValueChange"`。字段标签不会与滑块关联，因此还需设置 `aria-label`。

```tsx
<Form>
  <FormField
    initialValue={[40]}
    label="音量"
    name="volume"
    trigger="onValueChange"
  >
    <Slider thumbProps={{ 'aria-label': '音量' }} />
  </FormField>
</Form>
```

没有初始值时，滑块显示在 `min` 处，但在用户操作之前字段值仍为空，必填校验不会通过。需要默认提交 `min` 时，请将其设为 `initialValue`。

在原生表单中，设置 `name` 后值会随表单提交。有多个滑块时，每个值都以 `name[]` 为字段名提交。

### 颜色

`color` 设置已选范围和滑块边框的颜色，轨道使用同色的 20% 不透明度。

```tsx
<Slider
  color="success"
  defaultValue={[40]}
  thumbProps={{ 'aria-label': '音量' }}
/>
```

### 尺寸

| 尺寸  | 轨道粗细 | 滑块 |
| ----- | -------- | ---- |
| `xs`  | 5px      | 16px |
| `sm`  | 6px      | 18px |
| `md`  | 8px      | 20px |
| `lg`  | 10px     | 22px |
| `xl`  | 12px     | 24px |
| `2xl` | 14px     | 28px |

`xs` 和 `sm` 的滑块，可响应指针的区域向四周各扩大 8px。

### 自定义样式

`className` 作用于根容器，其他部分使用 `classNames`。

```tsx
<Slider
  className="max-w-80"
  classNames={{
    range: 'bg-carbon',
    thumb: 'border-carbon',
    track: 'bg-carbon/15'
  }}
  defaultValue={[55]}
  thumbProps={{ 'aria-label': '音量' }}
/>
```

### 组合使用

各个滑块需要不同属性时，可以自行组合子组件。每个值对应一个 `SliderThumb`。`color` 和 `size` 不通过 context 共享，需要分别传给支持它们的子组件。

```tsx
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from '@skyroc/web-ui';

<SliderRoot
  defaultValue={[20, 80]}
  size="lg"
>
  <SliderTrack
    color="info"
    size="lg"
  >
    <SliderRange color="info" />
  </SliderTrack>
  <SliderThumb
    aria-label="最低价"
    color="info"
    size="lg"
  />
  <SliderThumb
    aria-label="最高价"
    color="info"
    size="lg"
  />
</SliderRoot>;
```

## API

### Slider

同时支持 Radix `Slider.Root` 的其他属性（`children` 除外），这些属性和 `ref` 都会传给根容器。

| 属性                    | 类型                                                                                                    | 默认值         | 说明                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------- |
| `value`                 | `number[]`                                                                                              | -              | 当前值（受控）                                        |
| `defaultValue`          | `number[]`                                                                                              | `[min]`        | 初始值（非受控）                                      |
| `onValueChange`         | `(value: number[]) => void`                                                                             | -              | 值变化时触发，拖动过程中也会触发                      |
| `onValueCommit`         | `(value: number[]) => void`                                                                             | -              | 拖动结束且值有变化，或按键改变值时触发                |
| `min`                   | `number`                                                                                                | `0`            | 最小值                                                |
| `max`                   | `number`                                                                                                | `100`          | 最大值                                                |
| `step`                  | `number`                                                                                                | `1`            | 步长                                                  |
| `minStepsBetweenThumbs` | `number`                                                                                                | `0`            | 滑块之间的最小步数                                    |
| `orientation`           | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | 轨道方向                                              |
| `inverted`              | `boolean`                                                                                               | `false`        | 是否对调轨道的起点和终点                              |
| `disabled`              | `boolean`                                                                                               | `false`        | 是否禁用                                              |
| `name`                  | `string`                                                                                                | -              | 原生表单中的字段名                                    |
| `color`                 | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | 主题颜色                                              |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | 轨道粗细和滑块大小                                    |
| `className`             | `ClassValue`                                                                                            | -              | 根容器 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`            | `SliderClassNames`                                                                                      | -              | 各插槽的 class                                        |
| `trackProps`            | `SliderTrackProps`                                                                                      | -              | 传给 `SliderTrack` 的属性                             |
| `rangeProps`            | `SliderRangeProps`                                                                                      | -              | 传给 `SliderRange` 的属性                             |
| `thumbProps`            | `SliderThumbProps`                                                                                      | -              | 传给每个 `SliderThumb` 的属性                         |

`trackProps`、`rangeProps` 和 `thumbProps` 中的 `className` 会取代 `classNames` 中对应的插槽。

### 子组件

均支持对应 Radix 组件的属性。

| 子组件        | 说明                                            |
| ------------- | ----------------------------------------------- |
| `SliderRoot`  | 根容器，支持 `size`、`className`                |
| `SliderTrack` | 轨道，支持 `color`、`size`、`className`         |
| `SliderRange` | 已选范围，支持 `color`、`className`             |
| `SliderThumb` | 可拖动的滑块，支持 `color`、`size`、`className` |

### classNames 插槽

| Slot    | 对应元素         |
| ------- | ---------------- |
| `root`  | 根容器           |
| `track` | 轨道             |
| `range` | 轨道上的已选范围 |
| `thumb` | 每个滑块         |

## 无障碍

- 每个滑块的角色为 `slider`。只有一个滑块时，请在 `thumbProps` 中用 `aria-label` 或 `aria-labelledby` 设置名称；直接写在 `Slider` 上会传给根容器，对滑块无效。
- 有两个滑块时，默认名称为 “Minimum” 和 “Maximum”。在 `thumbProps` 中设置名称会让两者变成同一个名称，需要分别命名时请[组合使用](#组合使用)。

| 按键                      | 操作               |
| ------------------------- | ------------------ |
| `ArrowRight` / `ArrowUp`  | 增加一步           |
| `ArrowLeft` / `ArrowDown` | 减少一步           |
| `PageUp` / `PageDown`     | 增加 / 减少 10 步  |
| `Shift` + 方向键          | 移动 10 步         |
| `Home` / `End`            | 移到 `min` / `max` |

## 注意事项

- 在从右到左的布局中，横向滑块从右侧开始，`ArrowLeft` 和 `ArrowRight` 的作用互换。方向取自 `dir` 或 `ConfigProvider` 的 `direction`。
- 组件不显示当前值，需要时请自行渲染。
- 可通过 `ConfigProvider` 的 `slider` 统一设置所有滑块的 `className`、`classNames`、`color` 和 `size`。
