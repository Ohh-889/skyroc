# I18n

[English](./README.md) | 简体中文

admin shell 的国际化，基于 i18next：公共文案、语言切换，以及顶栏的语言按钮。

文案有两个来源：公共文案放在这里的 `langs/`，页面文案和应用特有的文案放在各应用里。应用的文案会深度合并到公共文案上，key 相同时以应用为准。

## 使用

渲染应用之前调用 `setupI18n`，并等它完成：

```ts
import { setupI18n } from '@shell/i18n';

await setupI18n({
  defaultLocale: localStg.get('lang') || 'zh-CN',
  messages: {
    'en-US': { page: enUSPage },
    'zh-CN': { page: zhCNPage }
  },
  missingWarn: import.meta.env.DEV,
  storage: {
    getLocale: () => localStg.get('lang'),
    setLocale: lang => localStg.set('lang', lang)
  }
});
```

渲染一次 `LangEffect`。它负责更新 `<html lang>`，dayjs 等其他库的语言也在这里同步：

```tsx
import { LangEffect } from '@shell/i18n';

<LangEffect onLocaleChange={syncLocales} />;
```

组件里用 `useTranslation` 翻译，用 `useLang` 读取或切换语言：

```tsx
import { useLang } from '@shell/i18n';
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
const { locale, setLocale } = useLang();

t('common.confirm');
setLocale('en-US');
```

React 之外用 `$t` 和 `setLng`：

```ts
import { $t, setLng } from '@shell/i18n';

$t('request.tokenExpired');
await setLng('en-US');
```

`LangSwitch` 是现成的语言切换按钮。后台顶栏已经自带，登录页则是自己渲染的。

完整的接入方式见 `apps/admin` 的 `src/locales`。

## 配置

`setupI18n` 的选项都是可选的。

| 选项             | 默认值        | 说明                                                 |
| ---------------- | ------------- | ---------------------------------------------------- |
| `defaultLocale`  | –             | 初始语言。不传则用已保存的语言，再没有就用 `zh-CN`   |
| `fallbackLocale` | `'en-US'`     | 当前语言缺少某个 key 时使用的语言                    |
| `localeOptions`  | 中文、English | `LangSwitch` 里列出的语言，格式为 `{ key, label }`   |
| `messages`       | –             | 应用自己的文案，按语言提供                           |
| `storage`        | –             | `{ getLocale, setLocale }`，不传则刷新后丢失所选语言 |
| `onLocaleChange` | –             | 每次加载语言后调用，包括首次；可以是异步函数         |
| `missingWarn`    | `false`       | 当前语言和回退语言都没有某个 key 时，在控制台警告    |
| `i18nextOptions` | –             | 额外的 i18next `init` 选项，会覆盖这里的设置         |

## API

| 名称                                                                         | 说明                                                                                                                             |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `useLang()`                                                                  | 返回 `locale`、`localeOptions`、`currentOption`、`fallbackLang`、`isCurrentLang(lang)`、`setLocale(lang)`（别名 `changeLocale`） |
| `setLng(lang)`                                                               | 切换语言并保存，等同于 `loadLocaleMessages`                                                                                      |
| `getCurrentLang()`                                                           | 当前语言                                                                                                                         |
| `$t(key, options?)`                                                          | 在 React 之外翻译                                                                                                                |
| `getLangFromStorage()`、`saveLangToStorage(lang)`                            | 读写已保存的语言，不会切换                                                                                                       |
| `getLangLabel(lang, options)`                                                | 从语言列表里取某个语言的显示名                                                                                                   |
| `langAtom`、`localeOptionsAtom`、`fallbackLangAtom`、`currentLangOptionAtom` | `useLang` 背后的 Jotai atom                                                                                                      |
| `i18n`、`reactI18nextInstance`                                               | i18next 实例，两个名字是同一个对象                                                                                               |

## 添加文案

- **只有一个应用用：** 加到该应用的 `src/locales/langs`。
- **所有应用共用：** 加到 `langs/zh-cn` 和 `langs/en-us` 下的 JSON 文件里。如果新建了文件，还要在 `langs/index.ts` 里给两种语言都加上。需要类型提示时，同时修改 `types/i18n.ts`。

## 添加语言

1. 把语言代码加到 `types.ts` 的 `LangType`。
2. 在 `langs/` 下新建目录，并在 `langs/index.ts` 里注册。
3. 在每个应用里补上文案、antd 和 dayjs 的语言包（`src/locales`），以及 `defaultLangOptions` 里的选项（`src/config.ts`）。

## 注意事项

- **`defaultLocale` 会覆盖已保存的语言。** 像示例那样优先传已保存的值，或者干脆不传。写死的话，用户选的语言每次刷新都会被重置。
- **不要把 `$t` 的结果存成模块级常量。** 它会在 `setupI18n` 之前执行，之后也不会随语言变化。放到函数里调用。
- **不要直接写 `langAtom`。** 这样只有 `locale` 变了，翻译不会变。用 `setLocale` 或 `setLng`。
- **`setLocale` 不会等切换完成。** 如果下一步要用新语言的文案，改用 `await setLng(lang)`。
- **传给 `t` 的 key 没有类型检查。** 写错了页面上会直接显示 key，所以开发环境要开着 `missingWarn`。自己定义的 key 常量可以标成 `I18n.I18nKey` 类型来检查。
