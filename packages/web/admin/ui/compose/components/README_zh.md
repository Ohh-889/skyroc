# Compose Components

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的通用界面组件，包括图标、主题容器、Portal、横向滚动、翻译文案和动画。组件不请求业务数据，也不管理路由。宿主应用负责图标文件、语言包、主题颜色和动画特性的加载入口。

## 使用

统一从 `@shell/ui/compose` 导入。`create-skyroc` 生成的 Admin 项目已经配好别名、UnoCSS、本地图标和语言包，并在 `src/App.tsx` 挂载 `LazyAnimate`。

| 需求                         | 使用                                          |
| ---------------------------- | --------------------------------------------- |
| Iconify 或本地 SVG 图标      | `SvgIcon`                                     |
| 跟随主题的容器，可切换反色   | `DarkModeContainer`                           |
| 在组件外的配置中放翻译文案   | `I18nLabel`                                   |
| 把内容渲染到其他 DOM 节点    | `Portal`                                      |
| 横向拖动或触摸滚动           | `BetterScroll`                                |
| 尚未完成的页面               | `LookForward`                                 |
| 数字滚动、逐字翻转、打字效果 | `NumberTicker`、`FlipText`、`TypingAnimation` |
| 登录页波浪背景               | `WaveBg`                                      |
| 懒加载 motion 特性           | `LazyAnimate`                                 |

```tsx
import { I18nLabel, NumberTicker, SvgIcon } from '@shell/ui/compose';

const options = [{ label: <I18nLabel i18nKey="common.add" />, value: 'add' }];

export const ComposeDemo = () => (
  <div className="flex items-center gap-8px">
    <SvgIcon icon="mdi:home" />
    <SvgIcon localIcon="logo" />
    <NumberTicker
      className="text-primary dark:text-primary"
      prefix="¥"
      value={9725}
    />
    {options.map(option => (
      <span key={option.value}>{option.label}</span>
    ))}
  </div>
);
```

需要操作滚动实例时，在事件处理函数中读取 ref。

```tsx
import type BScroll from '@better-scroll/core';
import { BetterScroll } from '@shell/ui/compose';
import { useRef } from 'react';

export const ScrollDemo = () => {
  const scrollRef = useRef<BScroll>(null);

  return (
    <div className="h-40px w-300px overflow-hidden">
      <BetterScroll
        options={{ click: true, scrollX: true, scrollY: false }}
        ref={scrollRef}
        onDoubleClick={() => scrollRef.current?.scrollTo(0, 0, 300)}
      >
        <div className="w-800px">横向拖动，双击回到起点</div>
      </BetterScroll>
    </div>
  );
};
```

## API

所有组件均为具名导出。Props 类型未导出，可用 `ComponentProps<typeof SvgIcon>` 获取。除标明必填外，属性均可选。

### 图标、容器和文案

| 组件                | 属性                        | 默认值          | 用途                               |
| ------------------- | --------------------------- | --------------- | ---------------------------------- |
| `SvgIcon`           | `icon: string \| null`      | 无              | Iconify 图标名，如 `mdi:home`      |
|                     | `localIcon: string \| null` | 无              | 本地 SVG 文件名，不含扩展名        |
|                     | `localIconPrefix: string`   | `'icon-local'`  | 本地图标的 symbol 前缀             |
|                     | `className`、`style`        | 无              | 图标样式，尺寸为 `1em`，随字号变化 |
| `DarkModeContainer` | `inverted: boolean`         | 关闭            | 使用反色背景。其余为 `div` 属性    |
| `I18nLabel`         | `i18nKey: string \| null`   | 无              | 翻译键                             |
|                     | `fallback: ReactNode`       | 无              | 没有翻译键时显示，不处理翻译缺失   |
|                     | `i18n: i18n`                | 当前上下文实例  | 指定 i18next 实例                  |
| `LookForward`       | `title: string`             | `'Coming Soon'` | 图标下方的标题                     |
|                     | `children: ReactNode`       | 无              | 替代标题                           |
| `WaveBg`            | `themeColor: string`        | 必填            | 生成渐变的主题色                   |

### `Portal` 与 `BetterScroll`

| 组件           | 属性                               | 默认值  | 用途                                          |
| -------------- | ---------------------------------- | ------- | --------------------------------------------- |
| `Portal`       | `children: ReactNode`              | 必填    | 要渲染的内容                                  |
|                | `container: string \| HTMLElement` | 必填    | `#id`、CSS 选择器或元素                       |
|                | `autoCreate: boolean`              | `false` | 找不到字符串对应的容器时创建                  |
|                | `tagName`                          | `'div'` | 自动创建的 HTML 标签                          |
|                | `fallback: ReactNode`              | `null`  | 容器不存在时显示的内容                        |
| `BetterScroll` | `options: Options`                 | 必填    | `@better-scroll/core` 选项                    |
|                | `ref: Ref<BScroll>`                | 必填    | 滚动实例，可调用 `refresh()`、`scrollTo()` 等 |
|                | 其他 `div` 属性                    | 无      | 传给外层元素                                  |

### 动画

**注意时间单位，`TypingAnimation` 用毫秒，其他组件用秒。**

| 组件              | 属性                        | 默认值     | 用途                                                          |
| ----------------- | --------------------------- | ---------- | ------------------------------------------------------------- |
| `NumberTicker`    | `value: number`             | 必填       | 目标值                                                        |
|                   | `direction: 'up' \| 'down'` | `'up'`     | `down` 从 `value` 变化到 0                                    |
|                   | `duration: number`          | 弹簧动画   | 定时动画的秒数                                                |
|                   | `delay: number`             | `0`        | 进入视口后、动画开始前的等待秒数                              |
|                   | `startValue: number`        | `0`        | 动画开始前显示的数字，不改变动画起点                          |
|                   | `decimalPlaces: number`     | `0`        | 固定小数位数                                                  |
|                   | `prefix`、`suffix`          | `''`       | 前后缀字符串，与数字之间各有一个空格                          |
|                   | 其他 `span` 属性            | 无         | 如 `className`                                                |
| `FlipText`        | `word: string`              | 必填       | 逐字显示的文字                                                |
|                   | `duration: number`          | `0.5`      | 每个字符的动画秒数                                            |
|                   | `delayMultiple: number`     | `0.08`     | 相邻字符的间隔秒数                                            |
|                   | `className: string`         | 无         | 作用于每个字符                                                |
|                   | `framerProps: Variants`     | 淡入并翻转 | 自定义 motion 变体，须包含 `hidden` 和 `visible`              |
| `TypingAnimation` | `children: string`          | 必填       | 要输入的文字，只接受字符串                                    |
|                   | `duration: number`          | `50`       | 每个字符的毫秒数                                              |
|                   | `delay: number`             | `0`        | 开始前的毫秒数                                                |
|                   | `startOnView: boolean`      | `false`    | 进入视口后再开始                                              |
|                   | `as: ElementType`           | `'div'`    | 渲染的元素                                                    |
|                   | `className`、`MotionProps`  | 无         | 传给 motion 元素                                              |
| `LazyAnimate`     | `children: ReactNode`       | 无         | 为内部的 motion `m.*` 组件异步加载 `domMax`，应用根部挂载一次 |

`motion.*` 组件自带特性，不依赖 `LazyAnimate`。

## 设计

- 图标统一经过 `SvgIcon`。菜单和标签页的数据可以只保存图标名，无需区分渲染方式。
- `LazyAnimate` 通过动态导入加载 `domMax`，将动画特性从首屏代码中拆出。
- 本目录被 `@shell/ui/antd` 依赖，不能反向导入。也不依赖布局和主题模块，颜色通过属性或 CSS 类传入。

## 行为约定

| 场景                         | 预期行为                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| 同时传 `icon` 和 `localIcon` | 显示本地图标。两者都没有时显示 `no-icon`                                                                |
| 本地图标                     | 模板读取 `src/assets/svg-icon`，前缀须与 `VITE_ICON_LOCAL_PREFIX` 一致                                  |
| `LookForward` 的图标         | 依赖本地图标 `expectation`，缺失时图形空白                                                              |
| `Portal` 查找容器            | 只在挂载后查找一次，首次渲染先显示 `fallback`。更换容器时同时更换 `key`                                 |
| `Portal` 自动创建            | 元素追加到 `body`，卸载时移除。已有容器不会被移除。字符串除去开头的 `#` 后直接作为 ID，建议只传 `#id`   |
| `BetterScroll` 初始化        | 选项只在挂载时读取。父组件首个 effect 中 ref 可能为 `null`                                              |
| `BetterScroll` 尺寸变化      | 宽度变化时自动刷新，高度变化时需调用 `ref.current?.refresh()`                                           |
| `BetterScroll` 卸载          | 自动销毁实例，无需手动调用 `destroy()`                                                                  |
| `NumberTicker` 开始播放      | 首次进入视口后等待 `delay` 再播放。传 `duration` 时使用定时动画，否则使用弹簧动画                       |
| `NumberTicker` 显示          | 固定使用 `en-US` 数字格式。倒数时将 `startValue` 设为 `value`。默认文字为白色，浅色页面需传 `className` |
| `NumberTicker` 更新          | `value` 变化后等待 `delay`，再从当前数字继续。修改前后缀或小数位时更换 `key`                            |
| `TypingAnimation` 更换文字   | 停止旧任务，从首字重新输入                                                                              |
| `WaveBg`                     | 绝对定位铺满最近的定位祖先。SVG 内部 ID 固定，同一页面只放一个                                          |

## 开发与维护

| 修改目标               | 涉及文件                                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 图标来源或回退         | [SvgIcon.tsx](./SvgIcon.tsx)                                                                                         |
| 反色容器、占位页、波浪 | [DarkModeContainer.tsx](./DarkModeContainer.tsx)、[LookForward.tsx](./LookForward.tsx)、[WaveBg.tsx](./WaveBg.tsx)   |
| 翻译文案               | [I18nLabel.tsx](./I18nLabel.tsx)                                                                                     |
| 容器查找与清理         | [Portal.tsx](./Portal.tsx)                                                                                           |
| 滚动初始化与刷新       | [BetterScroll.tsx](./BetterScroll.tsx)                                                                               |
| 数字和文字动画         | [NumberTicker.tsx](./NumberTicker.tsx)、[FlipText.tsx](./FlipText.tsx)、[TypingAnimation.tsx](./TypingAnimation.tsx) |
| 懒加载的动画特性       | [LazyAnimate.tsx](./LazyAnimate.tsx)、[animate-feature.ts](../animate-feature.ts)                                    |
| 对外导出               | [index.ts](./index.ts)                                                                                               |

- 新增组件后在 `index.ts` 导出，并更新两份 README。
- 不导入 `@/*` 等宿主路径，也不写入业务文案。多个应用都需要且不含业务概念的组件才放在这里。
- UnoCSS 类名写在 `.tsx` 中，模板配置只扫描这类文件。

## 验证

在 Skyroc 仓库根目录运行组件测试和类型检查。用例位于 `packages/web/admin/__tests__/ui/compose/index.test.tsx`。

```bash
pnpm --filter @skyroc/web-admin-shell test ui/compose/index
pnpm --filter @skyroc/web-admin-shell typecheck
```

测试不验证实际布局和动画。运行 `pnpm --filter admin-example dev`，登录后打开 `http://localhost:9528/plugin/icon` 检查图标，打开 `http://localhost:9528/home` 检查数字动画。

独立项目不包含 Shell 测试。在项目根目录运行 `pnpm typecheck` 和 `pnpm build`，再将 `ComposeDemo` 放到业务页面，应看到两个图标、滚动到 9,725 的数字和翻译后的文案。
