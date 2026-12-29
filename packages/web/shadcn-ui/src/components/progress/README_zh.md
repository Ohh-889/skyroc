# Progress 进度条

[English](./README.md) | 简体中文

展示任务的完成进度，如文件上传、分步表单。基于 [Radix UI Progress](https://www.radix-ui.com/primitives/docs/components/progress) 封装，使用 `tailwind-variants` 管理样式。

进度未知时，请使用 [`Spinner`](../spinner)；内容加载占位请使用 [`Skeleton`](../skeleton)；需要用户选择数值时，请使用 [`Slider`](../slider)。

## 使用

```tsx
import { Progress } from '@skyroc/web-ui';

const Demo = () => (
  <Progress
    aria-label="上传进度"
    value={60}
  />
);
```

进度条会撑满容器宽度。组件自身不保存状态，更新 `value` 后会以动画过渡到新位置。

### 最大值

`max` 默认为 `100`。设置后可以直接传入原始数值，不用换算成百分比。

```tsx
<Progress
  aria-label="已上传文件"
  max={8}
  value={3}
/>
```

### 标签

`Progress` 不渲染文字。请自行添加标签，并用 `aria-labelledby` 关联。

```tsx
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span id="upload-label">上传中</span>
    <span>{value}%</span>
  </div>
  <Progress
    aria-labelledby="upload-label"
    value={value}
  />
</div>
```

### 颜色

`color` 设置指示条的颜色，轨道使用同色的 20% 不透明度。

```tsx
<Progress
  aria-label="已用存储空间"
  color="warning"
  value={85}
/>
```

### 尺寸

`size` 调整进度条高度。

| 尺寸  | 高度 |
| ----- | ---- |
| `xs`  | 4px  |
| `sm`  | 6px  |
| `md`  | 8px  |
| `lg`  | 10px |
| `xl`  | 12px |
| `2xl` | 14px |

### 自定义样式

`className` 作用于轨道，指示条请使用 `classNames.indicator`。

```tsx
<Progress
  aria-label="上传进度"
  className="h-5 rounded-md"
  classNames={{ indicator: 'duration-500' }}
  value={60}
/>
```

## API

### Progress

同时支持 Radix `Progress.Root` 的其他属性和原生 `div` 的属性（`children` 除外），这些属性和 `ref` 都会传给轨道元素。

| 属性            | 类型                                                                                                    | 默认值           | 说明                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------- |
| `value`         | `number \| null`                                                                                        | -                | 当前进度，范围为 `0` 到 `max`                           |
| `max`           | `number`                                                                                                | `100`            | 任务完成时的值，必须大于 0                              |
| `getValueLabel` | `(value: number, max: number) => string`                                                                | 百分比，如 `60%` | 屏幕阅读器播报的当前进度文字                            |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`      | 主题颜色                                                |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`           | 高度                                                    |
| `className`     | `ClassValue`                                                                                            | -                | 轨道 class，与 `classNames.root` 合并，冲突时以后者为准 |
| `classNames`    | `ProgressClassNames`                                                                                    | -                | 各 slot 的 class                                        |

### classNames 插槽

| Slot        | 对应元素 |
| ----------- | -------- |
| `root`      | 轨道     |
| `indicator` | 指示条   |

## 无障碍

- 轨道的角色为 `progressbar`，请用 `aria-label` 或 `aria-labelledby` 设置名称。
- 不要只靠颜色表达失败等状态，请同时用文字说明。

## 注意事项

- 不传 `value` 时轨道为空，并播报为进度未知。组件没有为这种状态内置动画。
- `value` 超出 `0` 到 `max` 时，会显示为空或满，但控制台会报错，并播报为进度未知。请在传入前限制范围。
- 指示条始终从左向右填充，在从右到左的布局中也是如此。
- 可通过 `ConfigProvider` 的 `progress` 统一设置所有进度条的 `className`、`classNames`、`color` 和 `size`。
