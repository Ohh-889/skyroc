# Switch 开关

[English](./README.md) | 简体中文

开启或关闭单个设置，通常立即生效。基于 [Radix UI Switch](https://www.radix-ui.com/primitives/docs/components/switch) 封装，使用 `tailwind-variants` 管理样式。

- **`Switch`**：完整的开关，满足大多数场景。
- **`SwitchRoot` / `SwitchThumb`**：需要完全控制结构时，自行组合轨道和滑块。

选择多个选项，或在表单中勾选同意条款时，请使用 [`Checkbox`](../checkbox)；从多个选项中选择一个时，请使用 [`Radio`](../radio) 或 [`Segment`](../segment)。

## 使用

```tsx
import { Switch } from '@skyroc/web-ui';
import { useState } from 'react';

const Demo = () => {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      aria-label="开启通知"
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
};
```

不需要控制状态时，使用 `defaultChecked` 即可。

### 标签

`Switch` 不渲染标签。请添加 [`Label`](../label) 并用 `htmlFor` 关联，点击标签也会切换开关。

```tsx
<div className="flex items-center gap-2">
  <Switch id="notifications" />
  <Label htmlFor="notifications">开启通知</Label>
</div>
```

### 颜色

`color` 设置开启时的轨道颜色和聚焦环颜色，关闭时轨道始终为灰色。

```tsx
<Switch
  defaultChecked
  aria-label="自动备份"
  color="success"
/>
```

### 尺寸

`size` 同时调整轨道和滑块。

| 尺寸  | 轨道（宽 × 高） | 滑块 |
| ----- | --------------- | ---- |
| `xs`  | 28 × 16px       | 12px |
| `sm`  | 32 × 18px       | 14px |
| `md`  | 36 × 20px       | 16px |
| `lg`  | 40 × 22px       | 18px |
| `xl`  | 44 × 24px       | 20px |
| `2xl` | 52 × 28px       | 24px |

### 形状

`shape` 设为 `square` 时，轨道和滑块由胶囊形变为小圆角。

```tsx
<Switch
  aria-label="自动备份"
  shape="square"
/>
```

### 滑块图标

`children` 会渲染在滑块内，请使用图标等放得下的小尺寸内容。

```tsx
<Switch
  aria-label="深色模式"
  checked={dark}
  size="lg"
  onCheckedChange={setDark}
>
  {dark ? <Moon className="size-3" /> : <Sun className="size-3" />}
</Switch>
```

### 自定义样式

使用 `classNames` 设置轨道和滑块的样式。两者都带有 `data-state="checked"` 或 `data-state="unchecked"`。

```tsx
<Switch
  aria-label="测试功能"
  classNames={{
    root: 'data-[state=checked]:bg-violet-500',
    thumb: 'shadow-none'
  }}
/>
```

### 在表单中使用

设置 `name` 后，开关会随原生表单提交。与复选框一样，开启时提交 `value`，关闭时不提交。

```tsx
<form>
  <Switch
    aria-label="订阅邮件"
    name="newsletter"
    value="yes"
  />
</form>
```

### 自行组合

`SwitchThumb` 不会从 `SwitchRoot` 读取 `size` 和 `shape`，请给两者传入相同的值。

```tsx
<SwitchRoot
  aria-label="开启通知"
  size="lg"
>
  <SwitchThumb size="lg" />
</SwitchRoot>
```

## API

### Switch

同时支持原生 `button` 的属性，这些属性和 `ref` 都会传给轨道元素。

| 属性              | 类型                                                                                                    | 默认值      | 说明                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------- |
| `checked`         | `boolean`                                                                                               | -           | 是否开启（受控）                                        |
| `defaultChecked`  | `boolean`                                                                                               | `false`     | 初始是否开启（非受控）                                  |
| `onCheckedChange` | `(checked: boolean) => void`                                                                            | -           | 状态变化时触发                                          |
| `disabled`        | `boolean`                                                                                               | `false`     | 是否禁用                                                |
| `required`        | `boolean`                                                                                               | -           | 是否必须开启才能提交表单                                |
| `name`            | `string`                                                                                                | -           | 提交表单时的字段名                                      |
| `value`           | `string`                                                                                                | `'on'`      | 开启时提交的值                                          |
| `children`        | `ReactNode`                                                                                             | -           | 滑块内的内容                                            |
| `color`           | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                                |
| `shape`           | `'rounded' \| 'square'`                                                                                 | `'rounded'` | 轨道和滑块的形状                                        |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 尺寸                                                    |
| `className`       | `ClassValue`                                                                                            | -           | 轨道 class，与 `classNames.root` 合并，冲突时以后者为准 |
| `classNames`      | `Partial<Record<'root' \| 'thumb', ClassValue>>`                                                        | -           | 各 slot 的 class                                        |

### classNames 插槽

| Slot    | 对应元素 |
| ------- | -------- |
| `root`  | 轨道     |
| `thumb` | 滑块     |

### SwitchRoot

支持 `Switch` 除 `classNames` 以外的所有属性。其 `children` 为轨道内的内容，请在其中放置 `SwitchThumb`。

### SwitchThumb

同时支持原生 `span` 的属性。

| 属性        | 类型                                            | 默认值      | 说明                             |
| ----------- | ----------------------------------------------- | ----------- | -------------------------------- |
| `shape`     | `'rounded' \| 'square'`                         | `'rounded'` | 形状，应与 `SwitchRoot` 保持一致 |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 尺寸，应与 `SwitchRoot` 保持一致 |
| `className` | `ClassValue`                                    | -           | 滑块 class                       |

## 无障碍

- 轨道是角色为 `switch` 的 `button`，请用关联的 `Label`、`aria-label` 或 `aria-labelledby` 设置名称。
- 聚焦后按 `Space` 或 `Enter` 切换。
- 屏幕阅读器会播报开关状态，标签文字不要随状态改变。

## 注意事项

- `onCheckedChange` 接收的是新的状态，不是事件对象。
- 可通过 `ConfigProvider` 的 `switch` 统一设置所有开关的 `className`、`classNames`、`color`、`shape` 和 `size`。
- 单个开关设置 `classNames` 后会整体替换全局的 `classNames`，不会按 slot 合并。
- `SwitchRoot` 和 `SwitchThumb` 不读取 `ConfigProvider` 的配置。
