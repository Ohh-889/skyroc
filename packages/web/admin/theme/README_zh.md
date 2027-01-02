# Theme

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的主题设置与 Ant Design 接入层。用它切换明暗模式、调整颜色和布局、显示水印，或在组件外调用跟随当前主题的消息、通知和弹窗。布局和设置抽屉由 `@shell/layouts` 渲染，宿主负责启动顺序、语言包、用户名和存储策略。

## 使用

统一从 `@shell/theme` 导入。仓库内它指向 `packages/web/admin/theme`，`create-skyroc` 生成的独立 Admin 项目指向 `src/framework/theme`。两边都直接使用源码，无需安装单独的主题包。

### 在页面调整主题

生成的项目已经完成初始化。登录页和管理端顶栏有模式切换按钮，顶栏还可打开主题抽屉。页面可以直接使用 `useTheme()`，无需重复挂载 Provider。

```tsx
import { ThemeSchemaSegmented, useTheme } from '@shell/theme';
import { Button } from 'antd';

export const ThemeDemo = () => {
  const { darkMode, setSettings, themeScheme, watermark } = useTheme();

  function toggleWatermark() {
    setSettings({ watermark: { ...watermark, visible: !watermark.visible } });
  }

  return (
    <div>
      <ThemeSchemaSegmented />
      <p>
        {themeScheme} → {darkMode ? '深色' : '浅色'}
      </p>
      <Button onClick={toggleWatermark}>{watermark.visible ? '隐藏水印' : '显示水印'}</Button>
    </div>
  );
};
```

`themeScheme` 是用户选择，`darkMode` 是当前实际效果。图表和其他只接受明暗两态的组件应读取 `darkMode`。更新嵌套设置时先展开原对象，`setSettings` 只合并第一层。

### 调整应用启动配置

模板在 `src/bootstrap.tsx` 调用 `setupTheme({ buildTime: BUILD_TIME })`。脚手架按项目名设置 `VITE_STORAGE_PREFIX`，主题默认仍使用 `SR_`。要让加载页和主题共用缓存，并在新构建首次启动时跟随系统，可像 `apps/admin-example` 一样传入 `localStg`，再加上 `overrides`。替换原调用，只初始化一次。

```ts
import { defineThemeOverrides, setupTheme } from '@shell/theme';

import { localStg } from '@/utils/storage';

setupTheme({
  buildTime: BUILD_TIME,
  overrides: defineThemeOverrides({ themeScheme: 'auto' }),
  storage: localStg
});
```

`BUILD_TIME` 由 Admin Vite 注入。开发环境默认跳过覆盖，想立即预览可用 `setThemeScheme('auto')`。自建入口时，按模板的顺序接入。

- 在任何 store 首次读取主题前执行 `setupTheme`。按 `src/plugins/assets.ts` 引入 `uno.css` 和 `@shell/styles/global.css`。
- `src/App.tsx` 用 `@skyroc/core-state` 的 `JotaiProvider` 包住应用。`src/features/antd/AntdProvider.tsx` 将当前语言对应的 antd `locale` 和用户的 `userName` 传给主题模块的 `AntdProvider`。
- 在同一个 store 下挂载一次 `<ThemeEffect />`。模板放在 `src/features/effects/GlobalEffect.tsx`，与路由一起渲染。`AntdProvider` 不会自动挂载 `ThemeEffect`。未调用 `setupTheme` 时，`ThemeEffect` 仍同步根元素样式，但不写缓存。

### 在组件外确认并应用预设

在事件处理函数中调用 `confirmPreset('compact')`。先移除展示信息，再用默认设置补齐预设中缺失的嵌套字段。这样和内置抽屉一样，预设未指定的选项会恢复默认值。

```ts
import {
  getPreset,
  mergeThemeSettings,
  showConfirmModal,
  showSuccessNotification,
  themeSettingsAtom
} from '@shell/theme';
import type { PresetName } from '@shell/theme';
import { globalStore } from '@skyroc/core-state';

export function confirmPreset(key: PresetName): ReturnType<typeof showConfirmModal> {
  const { desc, i18nkey, name, order, version, ...patch } = getPreset(key);

  return showConfirmModal({
    title: `应用 ${name}？`,
    content: desc,
    onOk() {
      globalStore.set(themeSettingsAtom, mergeThemeSettings(patch));
      showSuccessNotification({ title: '已应用主题', description: name });
    }
  });
}
```

若要保留预设未指定的当前设置，在组件中用 `setSettings(mergeThemeSettings(patch, settings))`。只需要恢复内置默认值时调用 `reset()`。

## API

[状态与操作](#状态与操作) · [初始化](#初始化与合并) · [设置字段](#设置字段) · [预设](#预设) · [组件](#组件) · [反馈](#消息通知与弹窗) · [主题与 DOM](#主题与-dom-工具)

所有具名导出见 [index.ts](./index.ts)。`Theme.ThemeSetting` 和 `Theme.WatermarkSettings` 是全局类型，直接使用即可。可用 `Parameters<typeof showMessage>[0]` 和 `React.ComponentProps<typeof AntdProvider>` 分别提取消息配置和组件属性类型。

### 状态与操作

`useTheme()` 与 `useSettingsTheme()` 是同一个 Hook，均返回 `UseThemeReturn`。调用方读取所在 Jotai store 的状态。

| 返回字段                              | 类型                 | 含义                                                                    |
| ------------------------------------- | -------------------- | ----------------------------------------------------------------------- |
| `settings` 及展开的全部设置           | `Theme.ThemeSetting` | `themeScheme` 等同于 `settings.themeScheme`，其余字段同理               |
| `darkMode`                            | `boolean`            | `auto` 跟随 `prefers-color-scheme: dark` 的变化，其余模式仅 `dark` 为真 |
| `grayscaleMode`、`colourWeaknessMode` | `boolean`            | 分别对应 `grayscale`、`colourWeakness`                                  |
| `themeColors`                         | `ThemeColor`         | 应用信息色跟随规则后的五种颜色                                          |
| `settingsJson`                        | `string`             | `JSON.stringify(settings)`，不含派生值和操作                            |

以下方法都返回 `void`。

| 方法                                                                                      | 行为                                                                                             |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `setThemeScheme(mode: ThemeMode)` / `toggleThemeScheme()`                                 | 指定模式 / 按 `light → dark → auto → light` 循环                                                 |
| `setGrayscale(enabled: boolean)` / `setColourWeakness(enabled: boolean)`                  | 分别控制灰度和色弱滤镜，可以同时开启                                                             |
| `updateThemeColors(key: ThemeColorKey, color: string)`                                    | 传入颜色字符串，如 `'#2563eb'`。`primary` 写入 `themeColor`，其余写入 `otherColor[key]`          |
| `setThemeLayout(mode: ThemeLayoutMode)`                                                   | 修改 `layout.mode`，保留 `scrollMode`                                                            |
| `setWatermarkEnableUserName(enable: boolean)` / `setWatermarkEnableTime(enable: boolean)` | 控制是否追加用户名或时间，不改变水印可见性                                                       |
| `setSettings(update: Partial<Theme.ThemeSetting>)`                                        | 浅合并顶层字段。一次事件中对同一子对象的多项修改应合成一次写入，专用方法可能读到同一轮渲染的旧值 |
| `reset()`                                                                                 | 用 `defaultThemeSettings` 整体替换当前设置，不重新应用启动时的覆盖项，也不清空存储               |

`themeSettingsAtom` 是 Jotai 的可写 `PrimitiveAtom<Theme.ThemeSetting>`。在模板的 React 树外，用 `globalStore.get(themeSettingsAtom)` 读取，`globalStore.set(themeSettingsAtom, value)` 写入完整对象或 `prev => next`。`globalStore.sub(themeSettingsAtom, listener)` 返回取消订阅函数，`listener: () => void` 内重新读取即可。自建 Jotai store 时改用对应实例。

### 初始化与合并

`setupTheme(options?)` 返回 `void`，设置模块共用的存储适配器和 `themeSettingsAtom.init`。它不更新已读过该 atom 的 store。以下选项均可省略。

| 选项            | 类型与默认值                          | 作用                                                                                                                        |
| --------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `isProd`        | `boolean`，`import.meta.env.PROD`     | 控制启动时是否读取缓存、应用覆盖和检查版本                                                                                  |
| `buildTime`     | `string`，未设置                      | 作为 `overrideThemeFlag` 的比较值。省略或空字符串时，每次生产初始化都应用覆盖                                               |
| `overrides`     | `Partial<Theme.ThemeSetting>`，未设置 | 覆盖指定设置，优先级高于缓存                                                                                                |
| `storagePrefix` | `string`，`'SR_'`                     | 默认适配器使用 `window.localStorage`，直接拼接前缀和键名，以 JSON 读写                                                      |
| `storage`       | 同步对象，默认按前缀创建              | 传入后优先于 `storagePrefix`。`get(key)` 返回已解析的值，缺失返回 `null` 或 `undefined`，`set(key, value): void` 接受原始值 |

适配器收到不带前缀的键。`StorageType.Local` 包含 `themeSettings: Theme.ThemeSetting`、`overrideThemeFlag: string`、`darkMode: boolean` 和 `themeColor: string`。默认适配器在开发环境也需要浏览器。不能直接传原生 `localStorage`。自定义适配器需自行处理读写异常。

| 导出                                                                                        | 结果                                                                                                                     |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `defineThemeOverrides(overrides: Partial<Theme.ThemeSetting>)`                              | 返回同一 `Partial<Theme.ThemeSetting>` 对象，仅做静态类型检查                                                            |
| `defaultThemeSettings` / `getDefaultThemeSettings()`                                        | 同一个 `Theme.ThemeSetting` 默认对象，请勿原地修改                                                                       |
| `mergeThemeSettings(settings?: Partial<Theme.ThemeSetting>, defaults?: Theme.ThemeSetting)` | 返回 `Theme.ThemeSetting`。第二参默认是 `defaultThemeSettings`，省略第一参直接返回基底引用。传入设置时用 `defu` 递归补缺 |

`Partial` 只让顶层属性可选。深合并时忽略 `null` 和 `undefined`，保留 `false`、`0` 及额外字段。两边都是数组时会按传入值在前、默认值在后的顺序拼接。替换 `watermark.settings.offset` 这样的元组时，用对象展开和 `setSettings` 直接写入。

### 设置字段

下表列出 `Theme.ThemeSetting` 的必填字段和初始值，`?` 表示可选。尺寸和字号为像素数，开关为布尔值，颜色和文本为字符串。

| 字段                                         | 默认值与含义                                                                                  |
| -------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `themeScheme`                                | `ThemeMode`，默认 `light`，另可选 `dark` 或 `auto`                                            |
| `grayscale`、`colourWeakness`                | 均为 `false`，控制整个页面的滤镜                                                              |
| `themeColor`、`themeRadius`、`themeTextSize` | 主色 `#6366F1`、基础圆角 `6`、基础字号 `14`                                                   |
| `otherColor`                                 | `OtherColor`，包含 `info: #0EA5E9`、`success: #10B981`、`warning: #F59E0B`、`error: #F43F5E`  |
| `isInfoFollowPrimary`                        | `false`。开启后，计算出的 `info` 使用主色，保留 `otherColor.info` 供关闭后使用                |
| `recommendColor`                             | `false`。开启后，`updateThemeColors` 取 `recommended` 色板的 500 档。直接写入设置不经过此转换 |

`themeSchemeIcons` 符合 `ThemeIcons`，三个键均为必填字符串。`light`、`dark`、`auto` 对应的 Iconify 名称依次为 `material-symbols:sunny`、`material-symbols:nightlight-rounded`、`material-symbols:hdr-auto`。

#### 布局与页面

| 字段                | 默认值与含义                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `layout`            | `mode: 'vertical'`，菜单布局见下文。`scrollMode: 'content'`，`ThemeScrollMode` 可选内容区滚动 `content` 或外层滚动 `wrapper`                                                                                       |
| `page`              | `animate: true`，`animateMode: 'fade-slide'`。`ThemePageAnimateMode` 还支持 `fade`、`fade-bottom`、`fade-scale`、`zoom-fade`、`zoom-out`、`none`。禁用动画时使用 `none`                                            |
| `fixedHeaderAndTab` | `true`，固定顶栏和标签栏。横向布局使用 `wrapper` 滚动时始终固定                                                                                                                                                    |
| `header`            | `height: 56`。`multilingual.visible`、`globalSearch.visible`、`breadcrumb.visible`、`breadcrumb.showIcon` 均为 `true`，分别对应语言切换、搜索、面包屑和面包屑图标                                                  |
| `tab`               | `visible: true`、`height: 44`、`mode: 'chrome'`（`ThemeTabMode` 另有 `button`、`slider`）、`cache: true`、`closeTabByMiddleClick: false`。`cache` 控制启动时恢复标签，页面保活由路由 `keepAlive` 控制              |
| `sider`             | 展开和折叠宽度 `width: 248`、`collapsedWidth: 64`，混合菜单 `mixWidth: 90`、`mixCollapsedWidth: 64`、`mixChildMenuWidth: 200`。浅色下使用反色侧栏 `inverted: false`，自动选中首个菜单 `autoSelectFirstMenu: false` |
| `footer`            | `visible: true`、`fixed: false`、`height: 48`、`right: true`（横向布局为侧栏留位）。还需向 `AdminLayout` 提供 `footer` 插槽                                                                                        |

`ThemeLayoutMode` 决定菜单各级的位置。

| 模式                                                   | 菜单位置                                      |
| ------------------------------------------------------ | --------------------------------------------- |
| `vertical` / `horizontal`                              | 全部在左侧 / 全部在顶部                       |
| `vertical-mix` / `vertical-hybrid-header-first`        | 左侧分栏 / 顶部一级菜单，左侧分栏展示后续层级 |
| `top-hybrid-header-first` / `top-hybrid-sidebar-first` | 顶部一级、左侧子级 / 左侧一级、顶部子级       |

`header.breadcrumb`、`tab.closeTabByMiddleClick` 和 `sider.autoSelectFirstMenu` 由内置布局使用，分别控制面包屑、中键关闭标签和自动进入一级菜单下的第一个页面。最后一项只在三种 `hybrid` 布局中生效。移动端布局会备份当前模式，切到 `vertical` 并折叠侧栏，退出移动端时恢复。

#### 水印

| `watermark` 字段                             | 默认值与含义                                                                                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visible`、`text`、`enableCustomText`        | `false`、`'SkyrocAdmin'`、`true`。`enableCustomText` 只控制抽屉里的文本输入框                                                                               |
| `enableUserName`、`enableTime`、`timeFormat` | `false`、`false`、`'YYYY-MM-DD HH:mm'`。时间格式遵循 Day.js                                                                                                 |
| `settings`                                   | `Theme.WatermarkSettings` 即 antd `WatermarkProps`。默认 `font.fontSize: 16`、`height: 64`、`width: 344`、`offset: [12, 60]`、`rotate: -15`、`zIndex: 9999` |

`BaseWatermarkSettings` 仅描述上表中 `settings` 的基础字段，全部可选，`offset` 为 `[number, number]`，其余数值为 `number`，`font` 和 `font.fontSize` 均可省略。实际 `settings` 还可传 `gap`、`image`、`content` 等 antd 属性。需要持久化的值应能用 JSON 序列化。

#### 颜色与阴影类型

`tokens.light` 必须是完整的 `ThemeSettingToken`，包含 `colors: ThemeSettingTokenColor` 和 `boxShadow: ThemeSettingTokenBoxShadow`。`tokens.dark?` 可省略任一分组或组内字段。下表的值是配置数据，实际传给 antd 的字段见[主题与 DOM 工具](#主题与-dom-工具)。

| 颜色字段（字符串） | 浅色默认值           | 深色默认值           |
| ------------------ | -------------------- | -------------------- |
| `container`        | `rgb(255, 255, 255)` | `rgb(28, 28, 28)`    |
| `layout`           | `rgb(247, 250, 252)` | `rgb(18, 18, 18)`    |
| `inverted`         | `rgb(0, 20, 40)`     | 未设置               |
| `'base-text'`      | `rgb(31, 31, 31)`    | `rgb(224, 224, 224)` |
| `nprogress?`       | 未设置               | 未设置               |

`ThemeSettingTokenBoxShadow` 包含三个阴影字符串。浅色 `header` 和 `tab` 均为 `0 1px 2px rgb(0, 21, 41, 0.08)`，`sider` 为 `2px 0 8px 0 rgb(29, 35, 41, 0.05)`。深色未设置。

| 类型                                       | 结构                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeColor` / `ThemeColorKey`             | `OtherColor` 加 `primary: string`。键为 `primary`、`info`、`success`、`warning`、`error`                                                                            |
| `ColorPaletteNumber` / `ThemePaletteColor` | 数字 `50`、`100` 到 `900`（步长 100）、`950`。色板包含五个基础键和每个键的全部色阶，如 `primary-500`，值均为字符串                                                  |
| `ThemeTokenColor` / `ThemeTokenCSSVars`    | 前者合并 `ThemePaletteColor` 和 `ThemeSettingTokenColor`。后者含 `colors: ThemeTokenColor` 和 `boxShadow: ThemeSettingTokenBoxShadow`，两组均允许额外的字符串键值对 |
| `BaseToken`                                | `Record<string, Record<string, string>>`，按分组和名称保存字符串值                                                                                                  |

### 预设

`presets` 是原始 JSON 对象的映射，`PresetName` 是它的键。`getPreset(name: PresetName): ThemePreset` 返回对应引用，`getAllPresets(): ThemePreset[]` 返回按 `order` 升序排列的新数组，元素仍共享。读取不会应用预设，请勿原地修改。外部传入的键用 `Object.hasOwn(presets, key)` 检查，`getPreset` 不会为无效键返回默认预设。

| `PresetName` | 具名导出        | 主要设置                                                                      |
| ------------ | --------------- | ----------------------------------------------------------------------------- |
| `default`    | `defaultPreset` | 浅色，主色 `#646cff`，信息色跟随主色，侧栏宽 `220`。与 `reset()` 的默认值不同 |
| `shadcn`     | `shadcn`        | 浅色，主色 `#18181b`，圆角 `8`                                                |
| `azir`       | `azir`          | 浅色，主色 `#78a878`，开启推荐色和信息色跟随                                  |
| `dark`       | `dark`          | 深色，主色 `#646cff`，信息色跟随主色                                          |
| `compact`    | `compact`       | 顶栏高 `48`，按钮式标签栏高 `36`，隐藏页脚，未指定明暗模式                    |

`ThemePreset` 由 `ThemePresetMeta` 和 `Partial<Theme.ThemeSetting>` 组成。元数据必填 `name`、`desc`、`i18nkey`、`version`（字符串）和 `order`（数字）。`name` 是展示名，查找时使用上表的键。原始 JSON 可能连嵌套字段也不完整，例如 `compact.footer` 只有 `visible`。请先[补齐预设](#在组件外确认并应用预设)，避免直接浅合并。

### 组件

| 组件                   | 属性与用途                                                                                                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AntdProvider`         | 必传 `children: ReactNode`。可选 `locale: Locale`（`antd/lib/locale` 的语言包对象）和 `userName: string`（水印用户名）。提供 antd 主题、组件默认样式、反馈实例和水印                                        |
| `ThemeEffect`          | 无属性，返回 `null`。同步根元素样式并使用 `setupTheme` 选定的存储                                                                                                                                           |
| `ThemeSchemaSegmented` | 无属性，按 `auto`、`dark`、`light` 排列，选中时调用 `setThemeScheme`                                                                                                                                        |
| `ThemeSchemaSwitch`    | 点击循环切换。可选 `className: string`、`style: CSSProperties`、`showTooltip: boolean`（`true`）、`tooltipContent: string`（`'Theme Schema'`）、`tooltipPlacement: TooltipProps['placement']`（`'bottom'`） |

两个控件均直接操作共享状态，不接收 `value` 或 `onChange`。需要自定义交互时使用 Hook。

### 消息、通知与弹窗

在 `AntdProvider` 挂载后的事件或副作用中调用。模板的 `src/config.ts` 也转导出这些函数。这里的通知是 antd 浮层，不会写入 `@shell/notification` 的铃铛列表。

| 入口                                                                                                    | 对应的 antd 方法                             | 返回值        |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------- |
| `showMessage(config)`                                                                                   | `message.open`                               | `MessageType` |
| `showSuccessMessage`、`showErrorMessage`、`showInfoMessage`、`showWarningMessage`、`showLoadingMessage` | `message.success/error/info/warning/loading` | `MessageType` |
| `showNotification(config)`                                                                              | `notification.open`                          | `void`        |
| `showSuccessNotification`、`showErrorNotification`、`showInfoNotification`、`showWarningNotification`   | `notification.success/error/info/warning`    | `void`        |
| `destroyMessage(key?: React.Key)` / `destroyNotification(key?: React.Key)`                              | 分别调用 `destroy`，省略键清空该类全部浮层   | `void`        |
| `showModal(config)` / `showConfirmModal(config)`                                                        | 均为 `modal.confirm`                         | 弹窗句柄      |
| `showInfoModal`、`showSuccessModal`、`showErrorModal`、`showWarningModal`                               | `modal.info/success/error/warning`           | 弹窗句柄      |

#### 消息

`showMessage` 接收 `antd/es/message/interface` 的 `ArgsProps`。必传 `content: ReactNode`，可选 `type`（`success`、`error`、`info`、`warning`、`loading`）、`key`（字符串或数字）、`duration`（秒，默认 `3`，`0` 常驻）、`onClose(): void`、`onClick(event: React.MouseEvent<HTMLDivElement>): void` 和 `icon: ReactNode`。同一 `key` 可更新现有消息，`pauseOnHover` 默认 `true`。

五个快捷方法均接受 `(content, duration?, onClose?)`。首参可以是 `ReactNode` 或完整配置。第二参可传秒数或直接传 `() => void` 关闭回调。配置对象中的时长和回调优先，方法名决定类型。`MessageType` 既是关闭函数，也是 `PromiseLike<boolean>`。例如 `const hide = showLoadingMessage('正在保存', 0)`，请求结束时在 `finally` 中调用 `hide()`。可用 `await showSuccessMessage('已保存')` 等待消息关闭。

#### 通知

五个方法均接收一个 `antd/es/notification/interface` 的 `ArgsProps` 对象。字段均可选。

- `title`、`description`、`actions`、`icon`、`closeIcon` 为 `ReactNode`。优先用 `title` 和 `actions`，旧字段 `message` 和 `btn` 已废弃。`type` 支持消息类型中除 `loading` 外的四种，快捷方法指定类型。
- `key: React.Key` 用于更新或关闭。`duration` 默认 `4.5` 秒，`0` 或 `false` 常驻。`placement` 默认 `topRight`，还可选 `top`、`topLeft`、`bottom`、`bottomLeft`、`bottomRight`。
- `onClick()`、`onClose()` 均返回 `void`。`pauseOnHover` 默认 `true`，`showProgress` 可显示倒计时，`role` 可选 `alert`（默认）或 `status`。消息和通知均可传 `className`、`style`、`classNames`、`styles`。

#### 弹窗

六个方法均接收一个 antd `ModalFuncProps` 对象。常用可选项有 `title`、`content`、`icon`、`okText`、`cancelText`（均为 `ReactNode`）、`okButtonProps`、`cancelButtonProps`（`ButtonProps`）、`width`（字符串或数字）和 `okCancel`（是否显示取消按钮，确认框默认显示）。

- 按钮回调 `onOk`、`onCancel` 可用无参函数。同步返回时关闭，返回 Promise 时等待成功后关闭，拒绝时保留弹窗。需要手动关闭时可接收 `close: () => void`。`afterClose(): void` 在关闭后执行。
- 公开类型 `ModalFunc` 返回带 `destroy(): void` 和 `update(next): void` 的句柄。`next` 可传 `ModalFuncProps` 或 `(prev: ModalFuncProps) => ModalFuncProps`。通过 `onOk` 和 `onCancel` 判断用户选择，公开类型不保证 `await` 能得到布尔值。

### 主题与 DOM 工具

| 调用                                                                                | 返回值与作用                                                                                                                       |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `getThemeColors(settings: Theme.ThemeSetting)`                                      | `ThemeColor`，与 Hook 的 `themeColors` 使用相同的主色和信息色规则                                                                  |
| `getAntdTheme(colors: ThemeColor, darkMode: boolean, settings: Theme.ThemeSetting)` | 返回可传给 `ConfigProvider` 的 `ThemeConfig`。可直接传入 Hook 的 `themeColors`、`darkMode`、`settings`。单独调用不会初始化反馈实例 |
| `toggleCssDarkMode(darkMode = false)` / `isDarkModeClass()`                         | 前者按布尔值增删 `<html>` 的 `dark` 类，返回 `void`。后者返回该类是否存在的布尔值                                                  |
| `toggleAuxiliaryColorModes(grayscaleMode = false, colourWeakness = false)`          | 两个布尔参数。依次应用 `grayscale(100%)`、`invert(80%)`，覆盖 `<html>` 的内联 `filter`，返回 `void`                                |
| `clearAuxiliaryColorModes()`                                                        | 将内联 `filter` 置空，返回 `void`                                                                                                  |

DOM 工具需要 `document`，不会修改 atom。加载页可以提前设置暗色类，挂载后以 `ThemeEffect` 的同步结果为准。

`getAntdTheme` 用运行时的五种颜色覆盖内置色板，传入字号、圆角、控件高度 `36` 和 Button、Collapse、Menu、Modal、Segmented 的组件配置。浅色容器取 `tokens.light.colors.container`，深色固定为 `#1C1C1E`，边框分别为 `#C6C6C8` 和 `#2E3138`。`colorInverted` 始终读取 `tokens.light.colors.inverted`。当前不会将 `tokens.dark`、`boxShadow` 或 `nprogress` 自动映射成 CSS 变量。[进度条样式](../styles/nprogress.css) 依次使用 `--nprogress`、`--color-primary` 和 `#6366f1`。

## 设计

`setupTheme` 提供初始值，Jotai 保存用户设置。`useTheme` 基于设置和系统偏好计算实际明暗与颜色，避免系统切换时把用户选择的 `auto` 改写成固定值。布局读取同一份设置，`ThemeEffect` 单独负责浏览器副作用，`AntdProvider` 负责 antd 上下文。水印时钟单独渲染，每秒更新时间无需重新生成主题。

antd 通过 `cssVar: { key: 'root', prefix: '' }` 和 `hashed: false` 向应用提供稳定的变量名。亮暗算法都将主色锚定在 500 档。深色模式调整 antd 的 1–10 档映射，让背景取深色端，同时保持 50–950 的明暗顺序。修改色板时要保留 `blue1` 和 `blue-1` 等同值别名，分别供 antd 和项目样式使用。

## 行为约定

| 场景            | 预期行为                                                                                                                                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isProd: false` | 仍选定存储，直接使用内置默认值，跳过缓存、版本标记和覆盖                                                                                                                                             |
| `isProd: true`  | 优先级为生效的 `overrides` > 缓存的 `themeSettings` > 默认值。非空 `buildTime` 与标记一致时跳过覆盖，不一致时即使未传覆盖也写入新标记。无版本时不读写标记                                            |
| 挂载和更新      | `ThemeEffect` 在挂载及相应依赖变化时写入 `darkMode`、`themeColor`，开发环境也写。加载页读取这两个快照，初始化完整设置只读取 `themeSettings`                                                          |
| 刷新或关闭      | 仅在 `import.meta.env.DEV` 为假且触发 `beforeunload` 时写入整份设置，与 `isProd` 参数独立。**当前监听器捕获挂载时的设置，后续修改可能在刷新后丢失。** 卸载只移除该监听器，不保存设置或还原根元素样式 |
| 水印内容        | 隐藏时生成空字符串。可见时从 `text` 开始，依次按开关追加非空用户名和时间，以 `' - '` 分隔。仅可见且启用时间时每秒更新。最后展开的 `watermark.settings` 可覆盖 `content`                              |
| 调用反馈函数    | 初始化前调用（包括销毁）会记录错误并抛错。模块保存最近一次从 `App.useApp()` 取得的实例，卸载不重置。使用一个稳定的根 Provider                                                                        |
| 切换动画        | 系统偏好减少动态效果时直接切换。否则 `ThemeSchemaSwitch` 直接调用 `document.startViewTransition`，从 `auto` 切出时跳过 400 ms 圆形扩散。没有 API 可用性检测，旧浏览器可用分段控件或 Hook             |

## 开发与维护

| 修改目标              | 涉及文件                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 增加设置或操作        | 同步 [全局类型](./types/theme.d.ts)、[默认值](./config/default.ts)、[Hook](./hooks/use-theme.ts) 和实际消费组件。新增导出同步 [类型入口](./types/index.ts) 与 [公共入口](./index.ts)                                                                                     |
| 启动覆盖、缓存和 DOM  | [setup.ts](./setup.ts)、[合并与颜色](./utils/settings.ts)、[ThemeEffect](./components/ThemeEffect.tsx)、[暗色类](./utils/dark-mode.ts)、[滤镜](./utils/filters.ts)。保持 Hook 与 `getThemeColors` 结果一致                                                               |
| 模式切换与图标        | [按钮](./components/ThemeSchemaSwitch.tsx)、[分段控件](./components/ThemeSchemaSegmented.tsx)。同时更新 [组件图标](./components/shared.ts) 与 [公开映射](./config/default.ts)                                                                                            |
| 新增预设              | 在 [presets](./presets) 添加 JSON，在 [注册表](./presets/index.ts) 和公共入口导出。在[各语言的 theme.json](../i18n/langs) 补齐 `i18nkey` 下的 `name` 和 `desc`，检查[抽屉预设列表](../layouts/modules/theme-drawer/modules/preset/ThemePreset.tsx)                       |
| antd 样式、反馈和水印 | [AntdProvider](./antd/AntdProvider.tsx)、[反馈代理](./antd/ui.ts)、[antd 入口](./antd/index.ts)、[主题配置](./antd/shared.ts)、[种子色](./antd-algorithm/seed/index.ts)、[亮暗算法](./antd-algorithm/algorithm)、[色板映射](./antd-algorithm/shared/genColorMapToken.ts) |
| 布局选项              | [AdminLayout](../layouts/AdminLayout.tsx)、[设置抽屉](../layouts/modules/theme-drawer)、[选项](../layouts/options.tsx)。扩展模式时同时检查 [UnionKey](../types/app/union-key.d.ts) 和 [布局常量](../layouts/constant.ts)                                                 |

Shell 会整目录复制。内部使用相对路径或 `@shell/*`，把 `@/*`、`~/*`、用户查询、语言选择和应用存储留在宿主。修改行为时在仓库 `packages/web/admin/__tests__/theme` 的对应目录补测。

## 验证

在 Skyroc 仓库根目录运行模块测试和类型检查。

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/theme
pnpm --filter @skyroc/web-admin-shell typecheck
```

- 仓库根目录运行 `pnpm --filter admin-example dev`。在 `/interaction/theme`（`R_SUPER`）查看语义色和色阶，切换主题检查 `html.dark`。在 `/interaction/feedback`（`R_ADMIN`）测试加载消息关闭、通知和确认回调。
- 在独立项目根目录依次运行 `pnpm typecheck` 和 `pnpm dev`。在 `/login` 切换模式，登录后在顶栏抽屉调整主色和水印，检查按钮颜色和水印内容。独立项目不含 Shell 测试和上述示例页。
- 验证生产缓存时，在独立项目根目录运行 `pnpm build && pnpm preview`。检查所用前缀下的版本标记、主色和明暗快照，刷新后单独核对 `themeSettings`，注意上面的挂载快照限制。
