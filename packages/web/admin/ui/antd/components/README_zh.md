# Antd Components

[English](./README.md) | 简体中文 · [API](#api)

基于 Ant Design 的 Admin 组件，包括图标按钮、路由按钮、树、溢出提示和异常页。宿主应用负责全屏、固定、刷新等状态，以及路由、翻译文案和本地图标。

## 使用

统一从 `@shell/ui/antd` 导入。`create-skyroc` 生成的 Admin 项目已经接入根错误回退、路由错误页和 403、404、500 页面。

| 需求                         | 使用                                       |
| ---------------------------- | ------------------------------------------ |
| 图标按钮，可带提示和悬停动画 | `ButtonIcon`，传 `to` 时变为路由链接       |
| 带文字的路由按钮             | `ButtonLink`                               |
| 侧栏或面板中的树             | `AppTree`                                  |
| 文字溢出时才显示提示         | `BeyondHiding`                             |
| 全屏、固定、刷新按钮         | `FullScreen`、`PinToggler`、`ReloadButton` |
| 渲染出错后的回退界面         | `ErrorBoundary`，[需要外层边界](#异常页)   |
| 403、404、500 页面           | `ExceptionBase`                            |

```tsx
import { ButtonIcon, ButtonLink } from '@shell/ui/antd';

interface ToolbarProps {
  /** Called when the settings button is clicked. 点击设置按钮时触发。 */
  onOpenSettings: () => void;
}

export const Toolbar = (props: ToolbarProps) => {
  const { onOpenSettings } = props;

  return (
    <div className="flex items-center gap-8px">
      <ButtonIcon
        aria-label="设置"
        hoverAnimation="rotate"
        icon="mdi:cog"
        tooltipContent="设置"
        onClick={onOpenSettings}
      />
      <ButtonLink
        btnType="primary"
        to="/"
      >
        返回首页
      </ButtonLink>
    </div>
  );
};
```

### 异常页

**`ErrorBoundary` 只是回退界面，不会自行捕获错误。** 将它传给 `react-error-boundary` 的同名组件。

```tsx
import { ErrorBoundary as ErrorFallback } from '@shell/ui/antd';
import type { ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

interface SafeAreaProps {
  /** Content whose render errors should be caught. 需要捕获渲染错误的内容。 */
  children: ReactNode;
}

export const SafeArea = (props: SafeAreaProps) => {
  const { children } = props;

  return <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>;
};
```

用于 TanStack Router 的错误页时，将路由传入的 `reset` 传给 `resetErrorBoundary`，见模板的 `src/pages/error.tsx`。

## API

公开类型有 `AppTreeProps`、`ButtonIconProps`、`IconHoverAnimation` 和 `ButtonLinkComponentProps`，用 `import type` 导入。其他 Props 可用 `ComponentProps<typeof FullScreen>` 获取。除标明必填外，属性均可选。

### `ButtonIcon`

支持 antd 按钮属性，传入 `to` 时支持 [`ButtonLink`](#buttonlink) 的属性。默认是文字按钮，分别用 `type` 和 `btnType` 修改。

| 属性                     | 默认值            | 用途                                                                                   |
| ------------------------ | ----------------- | -------------------------------------------------------------------------------------- |
| `icon: string`           | 无                | Iconify 图标名                                                                         |
| `children: ReactNode`    | 无                | 自定义内容，优先于 `icon`                                                              |
| `hoverAnimation`         | 无                | `IconHoverAnimation`，可选值见下方                                                     |
| `tooltipContent: string` | 无                | 提示文字                                                                               |
| `tooltipPlacement`       | `'bottom'`        | antd 提示位置                                                                          |
| `tooltipProps`           | 无                | 其他 antd Tooltip 属性                                                                 |
| `triggerParent: boolean` | `false`           | 将提示挂到按钮的父节点，默认挂到 `body`                                                |
| `zIndex: number`         | `98`              | 提示层级                                                                               |
| `className: string`      | `'h-2xl text-lg'` | 按钮尺寸和样式                                                                         |
| `classNames`             | 无                | `{ button, icon, tooltip }`，前两项为字符串，`tooltip` 为 antd Tooltip 的 `classNames` |
| `styles`                 | 无                | `{ button, icon, tooltip }`，`icon` 为 CSS 样式，其余为对应 antd 组件的 `styles`       |

`IconHoverAnimation` 可选 `bounce`、`flip`、`pulse`、`rotate`、`scale`、`shake`、`spin`、`swing`、`tada`、`wiggle`。

### `ButtonLink`

接收 TanStack Router 的链接属性（`to`、`params`、`search` 等）和 antd 按钮属性。链接的 `type` 会占用同名属性，因此用 `btnType` 指定按钮类型。`preload` 默认为 `'intent'`。

### `AppTree`

`AppTreeProps<T>` 在 antd `TreeProps<T>` 上调整了两项。

| 属性           | 说明                                                                           |
| -------------- | ------------------------------------------------------------------------------ |
| `classNames`   | 只接收对象。`item`、`itemSwitcher`、`itemTitle` 追加到默认样式，其他键原样传递 |
| `switcherIcon` | 默认为带旋转动画的箭头                                                         |

### 提示与状态按钮

| 组件           | 属性                               | 默认值              | 用途                           |
| -------------- | ---------------------------------- | ------------------- | ------------------------------ |
| `BeyondHiding` | `title: ReactNode`                 | 必填                | 同时作为正文和提示内容         |
|                | `className`、`style`               | 无                  | 正文样式                       |
|                | 其他 `TooltipProps`                | 无                  | 不支持 `open` 和 `trigger`     |
| `FullScreen`   | `toggleFullscreen: () => void`     | 必填                | 点击回调                       |
|                | `full: boolean`                    | 关闭                | 当前是否全屏                   |
|                | `enterTooltip: string`             | `'Fullscreen'`      | 非全屏时的提示                 |
|                | `exitTooltip: string`              | `'Exit Fullscreen'` | 全屏时的提示                   |
|                | `className: string`                | 无                  | 按钮样式                       |
| `PinToggler`   | `className: string`                | 必填                | 按钮样式                       |
|                | `pin: boolean`                     | 未固定              | 当前是否固定                   |
|                | `onClick`                          | 无                  | 按钮点击回调                   |
|                | `unpinnedTooltip`、`pinnedTooltip` | `'Pin'`、`'Unpin'`  | 未固定和已固定时的提示         |
| `ReloadButton` | `reloading: boolean`               | 必填                | 是否正在刷新，为 `true` 时旋转 |
|                | 其他 `ButtonIconProps`             | 同 `ButtonIcon`     | 图标固定为刷新图标             |

### 异常组件

| 组件            | 属性                            | 默认值                   | 用途                       |
| --------------- | ------------------------------- | ------------------------ | -------------------------- |
| `ErrorBoundary` | `error: unknown`                | 必填                     | 捕获到的错误               |
|                 | `resetErrorBoundary`            | 必填                     | 重试按钮的回调             |
|                 | `isDev: boolean`                | `false`                  | 显示错误信息，代替通用提示 |
|                 | `errorHint: string`             | `'Something went wrong'` | 通用提示                   |
|                 | `retryText: string`             | `'Try Again'`            | 重试按钮文字               |
|                 | `themeColor: string`            | 主题色                   | 重试按钮背景色             |
| `ExceptionBase` | `type: '403' \| '404' \| '500'` | 必填                     | 决定显示的图形             |
|                 | `buttonText: string`            | `'Back to Home'`         | 返回按钮文字               |
|                 | `homePath: string`              | 见[行为约定](#行为约定)  | 返回地址                   |

## 设计

- `ButtonIcon` 统一按钮尺寸、提示和图标动画，`FullScreen`、`PinToggler`、`ReloadButton` 在它的基础上添加状态外观。
- `ButtonLink` 用 `createLink` 包装 antd 按钮，保留路由的类型检查、预加载和链接语义。
- 状态由调用方持有，文案通过属性传入。组件因此不依赖布局和国际化模块。`ExceptionBase` 从路由 context 读取首页，也避免依赖布局。

## 行为约定

| 场景                          | 预期行为                                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| `ButtonIcon` 的 `className`   | 字符串中没有 `h-` 或 `text-` 时补上默认高度或字号。只传 `text-primary` 会失去默认字号，需同时写 `text-lg` |
| `ButtonIcon` 的 `to`          | 只要传入这个属性就渲染为链接，值为 `undefined` 也一样                                                     |
| 只有图标的按钮                | 提示文字不等于无障碍名称，需传 `aria-label`                                                               |
| `ButtonLink`、`ExceptionBase` | 需要在 TanStack Router 内渲染                                                                             |
| `ExceptionBase` 的返回地址    | 依次取 `homePath`、路由 context 的 `homeRoute`、`getHomeRoute()`、`'/'`                                   |
| 异常页图形                    | 依赖宿主的本地图标 `error`、`no-permission`、`not-found`、`service-error`，缺失时图形空白                 |
| `BeyondHiding`                | 悬停时比较文字与父元素宽度，父元素需限制宽度并隐藏溢出                                                    |
| `FullScreen`、`PinToggler`    | 只显示传入的状态，切换逻辑由调用方实现                                                                    |

## 开发与维护

| 修改目标             | 涉及文件                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| 图标按钮和悬停动画   | [ButtonIcon.tsx](./ButtonIcon.tsx)、[button-icon-animations.css](./styles/button-icon-animations.css)          |
| 路由按钮             | [ButtonLink.tsx](./ButtonLink.tsx)                                                                             |
| 全屏、固定、刷新按钮 | [FullScreen.tsx](./FullScreen.tsx)、[PinToggler.tsx](./PinToggler.tsx)、[ReloadButton.tsx](./ReloadButton.tsx) |
| 树样式               | [AppTree.tsx](./AppTree.tsx)                                                                                   |
| 溢出判断             | [BeyondHiding.tsx](./BeyondHiding.tsx)                                                                         |
| 异常页               | [ErrorBoundary.tsx](./ErrorBoundary.tsx)、[ExceptionBase.tsx](./ExceptionBase.tsx)                             |
| 对外导出             | [index.ts](./index.ts)                                                                                         |

- 新增悬停动画时，同时更新 `IconHoverAnimation` 和 CSS 中的 `btn-icon-hover-*` 类。
- 新增组件后在 `index.ts` 导出组件和需要公开的类型，并更新两份 README。
- 可以从 `@shell/ui/compose` 导入 `SvgIcon`，不要反向依赖，也不要导入 `@/*` 等宿主路径。业务状态和权限判断留在宿主应用。

## 验证

在 Skyroc 仓库根目录运行组件测试和类型检查。用例位于 `packages/web/admin/__tests__/ui/antd`。

```bash
pnpm --filter @skyroc/web-admin-shell test ui/antd
pnpm --filter @skyroc/web-admin-shell typecheck
```

运行 `pnpm --filter admin-example dev`，登录后点击标签栏右侧的刷新和全屏按钮，图标应随状态变化。再打开 `http://localhost:9528/exception/404`，点击返回按钮应回到首页。

独立项目不包含 Shell 测试。在项目根目录运行 `pnpm typecheck` 和 `pnpm build`，再将 `Toolbar` 放到业务页面，检查提示、悬停动画和路由跳转。
