# I18n

English | [简体中文](./README_zh.md)

Internationalization for the admin shell, built on i18next: the shared messages, language switching, and the language button in the header.

Messages come from two places. Shared ones live here in `langs/`; page messages and anything else specific to an app live in that app. The app's messages are deep merged over the shared ones, and the app wins on the same key.

## Usage

Call `setupI18n` before rendering the app, and await it:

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

Render `LangEffect` once. It keeps `<html lang>` up to date, and is the place to sync other libraries such as dayjs:

```tsx
import { LangEffect } from '@shell/i18n';

<LangEffect onLocaleChange={syncLocales} />;
```

In components, translate with `useTranslation`, and read or change the language with `useLang`:

```tsx
import { useLang } from '@shell/i18n';
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
const { locale, setLocale } = useLang();

t('common.confirm');
setLocale('en-US');
```

Outside React, use `$t` and `setLng`:

```ts
import { $t, setLng } from '@shell/i18n';

$t('request.tokenExpired');
await setLng('en-US');
```

`LangSwitch` is the ready-made language button. The admin header already includes it; the login page renders its own.

For a complete setup, see `src/locales` in `apps/admin`.

## Options

All options of `setupI18n` are optional.

| Option           | Default       | Description                                                                              |
| ---------------- | ------------- | ---------------------------------------------------------------------------------------- |
| `defaultLocale`  | –             | Initial language. When omitted, the stored language is used, then `zh-CN`                |
| `fallbackLocale` | `'en-US'`     | Language used when the current one lacks a key                                           |
| `localeOptions`  | 中文, English | Languages listed in `LangSwitch`, as `{ key, label }`                                    |
| `messages`       | –             | The app's own messages, by language                                                      |
| `storage`        | –             | `{ getLocale, setLocale }`. Without it the choice is lost on refresh                     |
| `onLocaleChange` | –             | Called after each language load, including the first; may be async                       |
| `missingWarn`    | `false`       | Warn in the console when a key is found in neither the current nor the fallback language |
| `i18nextOptions` | –             | Extra i18next `init` options; they override the ones set here                            |

## API

| Name                                                                         | Description                                                                                                                 |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useLang()`                                                                  | `locale`, `localeOptions`, `currentOption`, `fallbackLang`, `isCurrentLang(lang)`, `setLocale(lang)` (alias `changeLocale`) |
| `setLng(lang)`                                                               | Switch the language and save it. Same as `loadLocaleMessages`                                                               |
| `getCurrentLang()`                                                           | Current language                                                                                                            |
| `$t(key, options?)`                                                          | Translate outside React                                                                                                     |
| `getLangFromStorage()`, `saveLangToStorage(lang)`                            | Read or write the stored language without switching                                                                         |
| `getLangLabel(lang, options)`                                                | Label of a language in a list of options                                                                                    |
| `langAtom`, `localeOptionsAtom`, `fallbackLangAtom`, `currentLangOptionAtom` | The Jotai atoms behind `useLang`                                                                                            |
| `i18n`, `reactI18nextInstance`                                               | The i18next instance; both names are the same object                                                                        |

## Adding messages

- **Used by one app:** add them to that app's `src/locales/langs`.
- **Shared by all apps:** add them to a JSON file under `langs/zh-cn` and `langs/en-us`. A new file must also be added to both languages in `langs/index.ts`. For type hints, update `types/i18n.ts` too.

## Adding a language

1. Add its code to `LangType` in `types.ts`.
2. Add its folder under `langs/` and register it in `langs/index.ts`.
3. In each app, add its messages, its antd and dayjs locales (`src/locales`), and its entry in `defaultLangOptions` (`src/config.ts`).

## Pitfalls

- **`defaultLocale` overrides the stored language.** Pass the stored value first, as in the example, or leave `defaultLocale` out. A fixed value resets the user's choice on every refresh.
- **Do not store the result of `$t` in a module-level constant.** It runs before `setupI18n` and never changes with the language. Call it inside a function.
- **Do not write `langAtom` directly.** That changes `locale` but not the translations. Use `setLocale` or `setLng`.
- **`setLocale` does not wait for the switch.** If the next step needs the new translations, use `await setLng(lang)`.
- **Keys passed to `t` are not type-checked.** A typo shows the key itself on the page, so keep `missingWarn` on in development. To check keys kept in your own constants, type them as `I18n.I18nKey`.
