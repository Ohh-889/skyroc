# I18n

[English](./README.md) | 简体中文 · [API](#api)

`@shell/i18n` 为 Skyroc Admin 提供公共文案、i18next 实例、语言状态和切换按钮。宿主应用负责页面与业务路由文案、语言偏好存储，以及 Ant Design、dayjs 等库的语言适配。

## 使用

### 在已有 Admin 项目中

`create-skyroc` 的 Admin 模板已在 `src/bootstrap.tsx` 中等待 `@/locales` 的 `setupI18n()` 完成。`src/App.tsx` 提供共享的 `JotaiProvider`，`GlobalEffect` 挂载 `LangEffect`。登录页和后台顶栏已有 `LangSwitch`，显示与否由主题设置 `header.multilingual.visible` 控制。页面无需再次初始化。

- **翻译文案**用 `react-i18next` 的 `useTranslation()`，切换语言时组件会重新渲染。`t('common.confirm')` 读取公共文案，`t('page.login.pwdLogin.title')` 读取应用文案。
- **新增页面文案**时，同步修改 `src/locales/langs/` 下的 `zh-cn/page.json` 和 `en-us/page.json`。例如在两份文件的 `orders` 对象中添加 `title`，页面用 `t('page.orders.title')`。业务路由标题放在同目录的 `route.json`。
- **切换语言**可直接渲染 `<LangSwitch />`。需要自定义控件时从 `useLang()` 取选项和操作。

```tsx
import { useLang } from '@shell/i18n';
import { useTranslation } from 'react-i18next';

export const LanguagePicker = () => {
  const { t } = useTranslation();
  const { isCurrentLang, localeOptions, setLocale } = useLang();

  return (
    <fieldset>
      <legend>{t('icon.lang')}</legend>
      {localeOptions.map(({ key, label }) => (
        <button
          disabled={isCurrentLang(key)}
          key={key}
          type="button"
          onClick={() => setLocale(key)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
};
```

### 在 React 外翻译或等待切换

`setLocale` 返回 `void`。如果下一步依赖新语言，或需要捕获切换错误，调用 `await setLng(lang)`。`$t` 只在调用时取值，模块级常量应保存 key，避免在初始化前翻译或一直显示旧文案。

```ts
import { $t, setLng } from '@shell/i18n';
import type { LangType } from '@shell/i18n';

const TOTAL_KEY: I18n.I18nKey = 'datatable.itemCount';

export async function switchAndFormatTotal(lang: LangType, total: number): Promise<string> {
  await setLng(lang);
  return $t(TOTAL_KEY, { total });
}
```

`switchAndFormatTotal('en-US', 3)` 会切换整个应用的语言，返回的 Promise 解析为 `Total 3 items`。只想翻译一次时，可对已注册的语言用 `$t(TOTAL_KEY, { lng: 'en-US', total: 3 })`。

### 自建应用入口

模板的 `src/locales/index.ts` 重新导出 `$t` 并封装 `setupI18n`。它从 `src/config.ts` 读取默认配置，传入应用文案，通过 `localStg` 的 `lang` 键保存选择，并在开发环境开启缺失警告。调用方选项优先，传入 `messages` 会整体替换模板的应用文案映射。

自行挂载 React 根节点时，在首次渲染前等待 `@shell/i18n` 的 `setupI18n`，并在 `@skyroc/core-state` 的 `JotaiProvider` 内挂载一次 `LangEffect`。下面的 Vite 入口示例需要 `<div id="app"></div>`，覆盖了语言按钮的提示文案，并在读取时校验保存的语言。

```tsx
import { LangEffect, LangSwitch, setupI18n } from '@shell/i18n';
import { JotaiProvider } from '@skyroc/core-state';
import { createRoot } from 'react-dom/client';

async function bootstrap() {
  const container = document.getElementById('app');
  if (!container) return;

  await setupI18n({
    messages: {
      'zh-CN': { icon: { lang: '选择语言' } },
      'en-US': { icon: { lang: 'Choose language' } }
    },
    missingWarn: import.meta.env.DEV,
    storage: {
      getLocale() {
        const value = localStorage.getItem('admin.locale');
        return value === 'zh-CN' || value === 'en-US' ? value : null;
      },
      setLocale: lang => localStorage.setItem('admin.locale', lang)
    }
  });

  createRoot(container).render(
    <JotaiProvider>
      <LangEffect />
      <LangSwitch />
    </JotaiProvider>
  );
}

bootstrap().catch(console.error);
```

## API

以下具名导出均来自 [`@shell/i18n`](./index.ts)。`useTranslation` 和可选的 `I18nextProvider` 来自 `react-i18next`。需要显式传入实例时，使用 `<I18nextProvider i18n={reactI18nextInstance}>` 包裹子树。

[初始化](#初始化) · [翻译与切换](#翻译与切换) · [状态与操作](#状态与操作) · [组件](#组件) · [文案类型](#文案类型)

### 初始化

`setupI18n(options?: LocaleSetupOptions): Promise<void>` 初始化共享实例并加载初始语言。直接调用 `await setupI18n()` 即可使用内置文案。以下默认值适用于首次调用，所有字段均可选。

| 选项             | 类型                                                       | 默认值与作用                                                                                                                        |
| ---------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `defaultLocale`  | `LangType`                                                 | 省略时先读 `storage.getLocale()`，再用 `'zh-CN'`。显式传值会跳过读取并写回该值                                                      |
| `fallbackLocale` | `LangType`                                                 | `'en-US'`。首次初始化设为 i18next 的 `fallbackLng`，每次初始化都注册回退文案                                                        |
| `localeOptions`  | `LangOption[]`                                             | `defaultLangConfig.langOptions`。按数组顺序显示，不限制可切换的语言                                                                 |
| `messages`       | `Partial<Record<LangType, ResourceLanguage>>`              | 默认仅用公共文案。按语言提供嵌套对象，直接写 `{ page: … }`，无需再包 `translation`                                                  |
| `storage`        | `LocaleStorage`                                            | 默认不持久化。同步读取偏好，首次加载和每次切换都会写入                                                                              |
| `onLocaleChange` | `LocaleChangeHandler`                                      | 默认无。每次加载并同步状态后执行，初始化和切换都会等待它完成                                                                        |
| `missingWarn`    | `boolean`                                                  | 默认关闭。首次初始化时控制 `saveMissing` 和内置缺失 key 警告                                                                        |
| `i18nextOptions` | `Omit<InitOptions, 'lng' \| 'fallbackLng' \| 'resources'>` | 首次初始化时最后浅合并。可覆盖 `interpolation.escapeValue: false`、`react.useSuspense: false`、`saveMissing` 和 `missingKeyHandler` |

`InitOptions` 和 `ResourceLanguage` 来自 `i18next`。`LangType` 为 `'zh-CN'` 或 `'en-US'`。`LocaleSetupOptions` 和下列四个类型均支持 `<TLang extends string = LangType>`。运行时入口使用 `LangType`，仅更改泛型不会注册新语言。

| 类型或常量                                    | 必填成员与语义                                                                                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LangOption`                                  | `key: TLang` 为菜单项和切换操作使用的语言代码，`label: string` 为显示名                                                                              |
| `LangConfig`、`defaultLangConfig: LangConfig` | `defaultLang: TLang` 为 `'zh-CN'`，`fallbackLang: TLang` 为 `'en-US'`，`langOptions: LangOption<TLang>[]` 依次为 `zh-CN`（中文）、`en-US`（English） |
| `LocaleStorage`                               | `getLocale(): TLang \| null`，没有有效值时返回 `null`。`setLocale(lang: TLang): void` 负责保存                                                       |
| `LocaleChangeHandler`                         | `(lang: TLang) => void \| Promise<void>`，接收已激活的语言                                                                                           |

### 翻译与切换

| 入口                                                           | 返回值与用途                                                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `i18n`、`reactI18nextInstance`                                 | 同一个注册了 `initReactI18next` 的 i18next 实例。初始化后可用 `i18n.exists('common.confirm')` 判断能否找到译文，返回布尔值                       |
| `$t(key, options?)`、`$t(key, defaultValue, options?)`         | 即 `i18n.t`，类型为 i18next 的 `TFunction`。`key` 可传字符串或按顺序尝试的字符串数组，`defaultValue` 为缺失时显示的字符串。普通文本返回 `string` |
| `setLng(lang: LangType)`、`loadLocaleMessages(lang: LangType)` | 均返回 `Promise<void>`。`setLng` 调用 `loadLocaleMessages`，注册文案、保存并激活语言                                                             |
| `getCurrentLang()`                                             | `LangType`，读取 `i18n.language`，初始化前返回 `'zh-CN'`                                                                                         |
| `getLangFromStorage()`                                         | `LangType \| null`，读取持久化值。没有适配器或记录时返回 `null`                                                                                  |
| `saveLangToStorage(lang: LangType)`                            | `void`，只保存，不切换。没有适配器时无操作                                                                                                       |
| `getLangLabel(lang: LangType, options: LangOption[])`          | `string`，取首个匹配项的 `label`。未匹配或标签为空字符串时返回语言代码                                                                           |

`$t` 的 `options` 使用 i18next 的 `TOptions`。插值变量直接传入，如 `{ total: 3 }` 对应 `{{total}}`。常用项还有 `defaultValue`、单次查询的 `lng` 和复数计数 `count`。`returnObjects: true` 允许返回对象或数组，`returnDetails: true` 返回包含译文 `res`、语言 `usedLng`、键 `usedKey` 等信息的对象。

### 状态与操作

`useLang(): UseLangReturn` 订阅下列 Jotai atom。只需要单个值时可用 `useAtomValue(langAtom)`（从 `jotai` 导入 Hook）。前 3 个 atom 可写，业务切换语言应走切换 API，避免状态与译文脱节。

| Hook 字段                   | 类型                          | 对应导出与行为                                                                             |
| --------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------ |
| `locale`                    | `LangType`                    | `langAtom`，翻译切换完成后更新                                                             |
| `localeOptions`             | `LangOption[]`                | `localeOptionsAtom`，为空时 Hook 取运行时配置。显式配置 `[]` 仍为空                        |
| `fallbackLang`              | `LangType`                    | `fallbackLangAtom`，值为空时 Hook 取运行时配置                                             |
| `currentOption`             | `LangOption \| undefined`     | 只读的 `currentLangOptionAtom`，取选项中首个 `key === locale` 的项，未匹配时为 `undefined` |
| `isCurrentLang`             | `(lang: LangType) => boolean` | 判断 `locale === lang`                                                                     |
| `changeLocale`、`setLocale` | `(lang: LangType) => void`    | 同一个函数，调用 `loadLocaleMessages` 后立即返回                                           |

### 组件

所有属性均可选。`LangSwitch` 用 `localeOptions` 生成下拉菜单，选中当前语言，点击菜单项调用 `setLocale`。`LangEffect` 返回 `null`。

| 组件属性                    | 类型                         | 默认值与作用                                                                           |
| --------------------------- | ---------------------------- | -------------------------------------------------------------------------------------- |
| `LangSwitch.className`      | `string`                     | 默认不传，应用于图标按钮                                                               |
| `LangSwitch.showTooltip`    | `boolean`                    | `true`，显示 `t('icon.lang')` 提示                                                     |
| `LangSwitch.visible`        | `boolean`                    | `true`，为 `false` 时返回 `null`                                                       |
| `LangEffect.onLocaleChange` | `(locale: LangType) => void` | 默认无。挂载、语言或回调引用变化时，先写入 `document.documentElement.lang`，再调用回调 |

需要等待的工作放在 `setupI18n({ onLocaleChange })`。`LangEffect` 在 React 提交后独立执行，`await setLng(lang)` 不等待它。模板在 `src/features/effects/GlobalEffect.tsx` 中用 `<LangEffect onLocaleChange={syncLocales} />` 同步 dayjs，`src/features/antd/AntdProvider.tsx` 则按 `useLang().locale` 选择 `antdLocales[locale]`。

### 文案类型

入口会加载全局 [`I18n` 命名空间](./types/i18n.ts)。`I18n.LangType` 和 `I18n.LangOption` 对应默认语言类型。`t` 和 `$t` 接受普通字符串，可像上例一样用 `I18n.I18nKey` 约束常量和路由元数据。

- `I18n.Schema['translation']` 即 `I18n.LocaleMessages`。`I18n.GetI18nKey<T>` 递归提取对象类型中以点号分隔的叶子路径。`I18n.I18nKey` 将它应用于 `I18n.LocaleMessages`。
- 公共分组 `common`、`datatable`、`form`、`icon`、`notification`、`request`、`system`、`theme` 对应 `I18n` 下首字母大写的接口（如 `Common`、`Datatable`）。`Theme` 还接受任意字符串键。`dropdown` 将每个 `App.Global.DropdownKey` 映射到字符串。
- 应用在 `src/types/i18n.d.ts` 中让 `I18n.Page` 继承 `AppLocaleMessages['page']`。新增顶层分组时，在 `src/locales/langs/index.ts` 中为两种语言注册文案，并在 `Page` 所在的 `declare global` 块中扩展 `I18n.LocaleMessages`。
- `route` 分组的 `I18n.RouteKey` 来自 `Router.RoutePath`。`TransformPath` 将 `/` 映射为 `home`，其他路径去掉开头的 `/`，再由 `ReplaceSlash` 把其余 `/` 替换为 `_`，如 `/login/register` 对应 `route.login_register`。路径类型为 `string` 时，`I18nRouteKey` 也为 `string`。`Route` 在 `I18nRouteMap` 上补充 `root` 和 `notFound` 两个字符串字段。

## 设计

`@shell/i18n` 在 monorepo 中指向 `packages/web/admin/i18n`。`create-skyroc` 的独立 Admin 项目将同一份源码复制到 `src/framework/i18n`。两处使用相同导入路径，因此模块通过配置接收应用资源和副作用，不能反向导入应用的 `@/*` 或 `~/*`。

模块静态导入公共 JSON，初始化时先注册回退语言。这样即使用户从未切到该语言，缺少文案时也能回退。i18next 负责查找文案并通知 `useTranslation`。

运行时和 React Hook 共用 `@skyroc/core-state` 的 `globalStore`，Jotai 默认 store 持有另一份状态。运行时在 i18next 完成切换后才更新 `langAtom`，保证订阅者拿到新语言时能立即读到对应译文。自定义构建配置需保持 `jotai`、`i18next` 和 `react-i18next` 各自只有一个实例。

## 行为约定

| 场景                 | 预期行为                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 启动                 | 按 `defaultLocale ?? storage?.getLocale() ?? 'zh-CN'` 选择语言。模板传入的 `globalConfig.defaultLang` 已优先读取 `localStg.get('lang')`。模块不校验语言代码，宿主应过滤无效值                            |
| 注册与回退           | 每种语言在 `translation` 下先深合并公共文案，再合并应用文案。同名叶子以应用为准，其他公共键保留。缺失时按 i18next 回退规则查找，仍未命中则显示 `defaultValue` 或 key                                     |
| 缺失警告             | 在默认处理器下，开启 `missingWarn` 后只对包含 `.` 的缺失 key 发出 `console.warn`。传入 `defaultValue` 仍可能告警，不含点号的普通文本不告警                                                               |
| 首次加载与每次切换   | 注册目标文案 → 写存储 → 等待 `i18n.changeLanguage` → 更新 `langAtom` → 等待初始化选项中的回调。切到相同语言也执行，直接调用原生 `changeLanguage` 会绕过模块的存储与状态同步                              |
| 异常与并发           | 存储抛错或初始化选项中的回调失败时，Promise 会被拒绝，已完成的步骤不会回滚。回调失败时语言已切换。模块不排队，依赖调用顺序时逐次 `await`                                                                 |
| 再次调用 `setupI18n` | 重新选择初始语言。省略的 `fallbackLocale`、`localeOptions`、`messages`、`storage`、`onLocaleChange` 沿用上次配置。新 `messages` 会替换配置中的映射，但不会清空已注册资源，之前仅由应用提供的键仍可能查到 |
| 实例已初始化         | 不再执行 `i18n.init`。更改 `fallbackLocale` 会更新 atom 并注册资源，但 i18next 实际查询用的 `fallbackLng` 仍沿用首次配置。`missingWarn` 和 `i18nextOptions` 也仅首次生效                                 |

## 开发与维护

| 修改目标                           | 涉及文件                                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 初始化、注册、切换顺序、存储与标签 | [i18n.ts](./i18n.ts)、[utils/helpers.ts](./utils/helpers.ts)                                                         |
| 语言代码、默认值与接入选项         | [types.ts](./types.ts)、[config/default.ts](./config/default.ts)                                                     |
| 订阅状态、派生选项与 Hook 返回值   | [atoms/lang.ts](./atoms/lang.ts)、[hooks/use-lang.ts](./hooks/use-lang.ts)                                           |
| 按钮、文档语言与 React 副作用      | [LangSwitch.tsx](./features/lang/LangSwitch.tsx)、[LangEffect.tsx](./features/lang/LangEffect.tsx)                   |
| 公共文案和键类型                   | [zh-cn](./langs/zh-cn)、[en-us](./langs/en-us)、[langs/index.ts](./langs/index.ts)、[types/i18n.ts](./types/i18n.ts) |
| 增加公开能力                       | 同步 [index.ts](./index.ts) 的导出、相关类型和两份 README                                                            |

- **新增公共文案**时保持两种语言的路径和插值名一致。新增 JSON 分组还要在 `langs/index.ts` 为两种语言注册，并扩展 `I18n.LocaleMessages`。多数公共分组的类型从中文资源推导。
- **新增语言**时扩展 `LangType`、`localeResources` 和 `defaultLangConfig.langOptions`。同步各宿主的 `src/locales/langs/index.ts` 与文案、`src/config.ts` 的 `defaultLangOptions`、`src/locales/antd.ts` 和 `src/locales/sync.ts` 中的映射与语言包导入，以及存储校验。

## 验证

在 monorepo 根目录运行以下命令。i18n 单测覆盖文案合并、语言切换和偏好存储。其余检查覆盖 Shell 与模板应用的类型、脚手架复制和别名。

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/i18n
pnpm --filter @skyroc/web-admin-shell typecheck
pnpm --filter skyroc-admin typecheck
pnpm --filter create-skyroc test __tests__/create-admin-smoke.test.ts
pnpm --filter skyroc-admin dev
```

在生成的独立 Admin 项目根目录运行 `pnpm typecheck` 和 `pnpm dev`。两种环境均可在未登录时打开 `/login`，从中文切换到 English。登录表单标题「密码登录」应变为「Password Login」，公共按钮「确认」应变为「Confirm」，`<html lang>` 应变为 `en-US`，刷新后仍为英文。
