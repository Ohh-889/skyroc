# I18n

English | [简体中文](./README_zh.md) · [API](#api)

`@shell/i18n` provides shared translations, an i18next instance, language state and a language switcher for Skyroc Admin. The host app owns page and route translations, persists the user's choice and adapts libraries such as Ant Design and dayjs to the active language.

## Usage

### In an existing Admin app

The `create-skyroc` Admin template already awaits `setupI18n()` from `@/locales` in `src/bootstrap.tsx`. `src/App.tsx` supplies the shared `JotaiProvider`, and `GlobalEffect` mounts `LangEffect`. Both the login page and the admin header include `LangSwitch`, controlled by the `header.multilingual.visible` theme setting. Pages can use translations immediately.

- **Translate in React** with `useTranslation()` from `react-i18next`. The component re-renders when the language changes. `t('common.confirm')` reads a shared message and `t('page.login.pwdLogin.title')` reads an app message.
- **Add a page message** to both `zh-cn/page.json` and `en-us/page.json` under `src/locales/langs/`. For example, nest `title` under `orders` in both files and call `t('page.orders.title')`. Put app route titles in the adjacent `route.json` files.
- **Switch languages** with `<LangSwitch />`. For a custom control, get the options and actions from `useLang()`.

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

### Translate outside React or wait for a switch

`setLocale` returns `void`. Use `await setLng(lang)` when the next step needs the new language or you need to catch errors. `$t` reads the translation at call time. Store keys in module-level constants to avoid translating before setup or keeping a stale string.

```ts
import { $t, setLng } from '@shell/i18n';
import type { LangType } from '@shell/i18n';

const TOTAL_KEY: I18n.I18nKey = 'datatable.itemCount';

export async function switchAndFormatTotal(lang: LangType, total: number): Promise<string> {
  await setLng(lang);
  return $t(TOTAL_KEY, { total });
}
```

`switchAndFormatTotal('en-US', 3)` changes the language for the entire app and resolves to `Total 3 items`. For a single lookup in an already registered language, use `$t(TOTAL_KEY, { lng: 'en-US', total: 3 })`.

### Set up a custom entry point

The template's `src/locales/index.ts` re-exports `$t` and wraps `setupI18n`. It reads defaults from `src/config.ts`, supplies the app messages, persists the choice under `lang` via `localStg` and enables missing key warnings in development. Caller options override these settings. Passing `messages` replaces the template's entire app message map.

For a custom React root, await `setupI18n` from `@shell/i18n` before rendering. Mount `LangEffect` once inside `JotaiProvider` from `@skyroc/core-state`. This Vite entry point expects `<div id="app"></div>`, overrides the switcher's tooltip and validates the stored language on read.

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

Import the following named exports from [`@shell/i18n`](./index.ts). `useTranslation` and the optional `I18nextProvider` come from `react-i18next`. To pass the instance explicitly, wrap the subtree in `<I18nextProvider i18n={reactI18nextInstance}>`.

[Setup](#setup) · [Translation and switching](#translation-and-switching) · [State and actions](#state-and-actions) · [Components](#components) · [Message types](#message-types)

### Setup

`setupI18n(options?: LocaleSetupOptions): Promise<void>` initializes the shared instance and loads the initial language. `await setupI18n()` is sufficient for the built-in messages. All fields are optional. The defaults below apply to the first call.

| Option           | Type                                                       | Default and behavior                                                                                                                                              |
| ---------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultLocale`  | `LangType`                                                 | Defaults to `storage.getLocale()`, then `'zh-CN'`. An explicit value skips the read and is written back to storage                                                |
| `fallbackLocale` | `LangType`                                                 | `'en-US'`. Sets i18next's `fallbackLng` on first initialization. Every setup registers the fallback messages                                                      |
| `localeOptions`  | `LangOption[]`                                             | `defaultLangConfig.langOptions`. Controls menu order and visibility of choices without restricting programmatic switches                                          |
| `messages`       | `Partial<Record<LangType, ResourceLanguage>>`              | Shared messages only by default. Give each language a nested object such as `{ page: … }` without a `translation` wrapper                                         |
| `storage`        | `LocaleStorage`                                            | No persistence by default. Reads the preference synchronously and writes on the initial load and every switch                                                     |
| `onLocaleChange` | `LocaleChangeHandler`                                      | Omitted by default. Setup and switching await this callback after each load and state update                                                                      |
| `missingWarn`    | `boolean`                                                  | Off by default. Controls `saveMissing` and the built-in missing key warning at first initialization                                                               |
| `i18nextOptions` | `Omit<InitOptions, 'lng' \| 'fallbackLng' \| 'resources'>` | Shallowly merged last on first initialization. Can override `interpolation.escapeValue: false`, `react.useSuspense: false`, `saveMissing` and `missingKeyHandler` |

`InitOptions` and `ResourceLanguage` come from `i18next`. `LangType` is `'zh-CN'` or `'en-US'`. `LocaleSetupOptions` and the four types below accept `<TLang extends string = LangType>`. Runtime functions use `LangType`. A type argument alone cannot register another language.

| Type or constant                              | Required members and meaning                                                                                                                              |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LangOption`                                  | `key: TLang` is the code used for menu selection and switching. `label: string` is the display name                                                       |
| `LangConfig`, `defaultLangConfig: LangConfig` | `defaultLang: TLang` is `'zh-CN'`, `fallbackLang: TLang` is `'en-US'`, and `langOptions: LangOption<TLang>[]` lists `zh-CN` (中文) then `en-US` (English) |
| `LocaleStorage`                               | `getLocale(): TLang \| null` returns `null` if no valid value exists. `setLocale(lang: TLang): void` saves the choice                                     |
| `LocaleChangeHandler`                         | `(lang: TLang) => void \| Promise<void>` receives the newly activated language                                                                            |

### Translation and switching

| Entry point                                                    | Result and purpose                                                                                                                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n`, `reactI18nextInstance`                                 | The same i18next instance with `initReactI18next` registered. After setup, `i18n.exists('common.confirm')` checks whether the key resolves and returns a boolean        |
| `$t(key, options?)`, `$t(key, defaultValue, options?)`         | Alias of `i18n.t` (i18next's `TFunction`). Pass a string or an ordered array of strings as `key`. Text lookups return a `string`, using `defaultValue` as fallback text |
| `setLng(lang: LangType)`, `loadLocaleMessages(lang: LangType)` | Both return `Promise<void>`. `setLng` delegates to `loadLocaleMessages`, which registers, persists and activates the language                                           |
| `getCurrentLang()`                                             | `LangType` from `i18n.language`, or `'zh-CN'` before initialization                                                                                                     |
| `getLangFromStorage()`                                         | `LangType \| null`. Reads the persisted value, returning `null` without a record or adapter                                                                             |
| `saveLangToStorage(lang: LangType)`                            | `void`. Saves without switching. Does nothing without an adapter                                                                                                        |
| `getLangLabel(lang: LangType, options: LangOption[])`          | `string`. Returns the first matching `label`, falling back to the language code if there is no match or the label is empty                                              |

The `options` parameter of `$t` accepts i18next's `TOptions`. Pass interpolation values directly, e.g. `{ total: 3 }` for `{{total}}`. Common options include `defaultValue`, `lng` for a single lookup and `count` for plurals. `returnObjects: true` allows object or array results. `returnDetails: true` returns an object with the translation in `res`, the language in `usedLng` and the key in `usedKey`, among other fields.

### State and actions

`useLang(): UseLangReturn` subscribes to these Jotai atoms. For one value, use `useAtomValue(langAtom)` with the hook from `jotai`. The first three atoms are writable. Use the switching API to keep state and translations in sync.

| Hook field                  | Type                          | Related export and behavior                                                                                    |
| --------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `locale`                    | `LangType`                    | `langAtom` updates once the translations have switched                                                         |
| `localeOptions`             | `LangOption[]`                | The hook reads `localeOptionsAtom`, using the runtime list if empty. An explicitly configured `[]` stays empty |
| `fallbackLang`              | `LangType`                    | The hook reads `fallbackLangAtom`, using the runtime setting if empty                                          |
| `currentOption`             | `LangOption \| undefined`     | Read-only `currentLangOptionAtom` selects the first option with `key === locale`, or `undefined` if absent     |
| `isCurrentLang`             | `(lang: LangType) => boolean` | Tests `locale === lang`                                                                                        |
| `changeLocale`, `setLocale` | `(lang: LangType) => void`    | The same function. Starts `loadLocaleMessages` and returns immediately                                         |

### Components

All props are optional. `LangSwitch` builds a dropdown from `localeOptions`, selects the active language and calls `setLocale` on menu clicks. `LangEffect` returns `null`.

| Prop                        | Type                         | Default and behavior                                                                                                                                  |
| --------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LangSwitch.className`      | `string`                     | Omitted by default. Applied to the icon button                                                                                                        |
| `LangSwitch.showTooltip`    | `boolean`                    | `true`. Shows `t('icon.lang')` as a tooltip                                                                                                           |
| `LangSwitch.visible`        | `boolean`                    | `true`. Returns `null` when `false`                                                                                                                   |
| `LangEffect.onLocaleChange` | `(locale: LangType) => void` | Omitted by default. On mount and whenever the language or callback reference changes, sets `document.documentElement.lang` before calling the handler |

Put work that must finish before the switch resolves in `setupI18n({ onLocaleChange })`. `LangEffect` runs independently after React commits, so `await setLng(lang)` does not wait for it. In the template, `src/features/effects/GlobalEffect.tsx` renders `<LangEffect onLocaleChange={syncLocales} />` to update dayjs. `src/features/antd/AntdProvider.tsx` uses `useLang().locale` to select `antdLocales[locale]`.

### Message types

The entry point loads the global [`I18n` namespace](./types/i18n.ts). `I18n.LangType` and `I18n.LangOption` use the default language types. Both `t` and `$t` accept plain strings. Use `I18n.I18nKey` to check constants and route metadata as shown above.

- `I18n.Schema['translation']` is `I18n.LocaleMessages`. `I18n.GetI18nKey<T>` recursively collects dotted leaf paths from an object type. `I18n.I18nKey` applies it to `I18n.LocaleMessages`.
- The shared groups `common`, `datatable`, `form`, `icon`, `notification`, `request`, `system` and `theme` have matching interfaces in `I18n` (`Common`, `Datatable`, etc.). `Theme` also accepts arbitrary string keys. `dropdown` maps each `App.Global.DropdownKey` to a string.
- The app extends `I18n.Page` with `AppLocaleMessages['page']` in `src/types/i18n.d.ts`. For a new top-level group, register it for both languages in `src/locales/langs/index.ts` and augment `I18n.LocaleMessages` in the same `declare global` block as `Page`.
- For `route`, `I18n.RouteKey` comes from `Router.RoutePath`. `TransformPath` maps `/` to `home`. For other paths it strips the leading `/` and uses `ReplaceSlash` to turn remaining slashes into `_`, so `/login/register` gives `route.login_register`. If paths are typed as `string`, `I18nRouteKey` is also `string`. `Route` extends `I18nRouteMap` with two more string fields, `root` and `notFound`.

## Design

`@shell/i18n` resolves to `packages/web/admin/i18n` in the monorepo. Standalone Admin projects generated by `create-skyroc` get a copy under `src/framework/i18n`. Both use the same import path. The shell receives app resources and callbacks through configuration so it can be copied without importing app-specific `@/*` or `~/*` paths.

The shell imports shared JSON files statically. Setup registers the fallback bundle up front so translations can fall back to a language the user has never selected. i18next resolves messages and notifies `useTranslation`.

The runtime and React hooks share `globalStore` from `@skyroc/core-state`. Jotai's default store holds separate state. The runtime updates `langAtom` after i18next switches languages so subscribers can immediately read the new translations. Custom bundlers should resolve a single copy each of `jotai`, `i18next` and `react-i18next`.

## Behavior

| Scenario                      | Expected behavior                                                                                                                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Startup                       | Selection follows `defaultLocale ?? storage?.getLocale() ?? 'zh-CN'`. The template's `globalConfig.defaultLang` already checks `localStg.get('lang')` first. The host should reject invalid language codes because the module does no runtime validation                                   |
| Registration and fallback     | For each language, the shell merges shared messages into `translation` first, then merges app messages recursively. App values win at matching leaves. Other shared keys remain available. A missing key follows i18next's fallback chain, then displays `defaultValue` or the key         |
| Missing key warnings          | With `missingWarn` enabled, the built-in handler calls `console.warn` only for missing keys containing `.`. A `defaultValue` can still produce a warning. Plain text without a dot is ignored                                                                                              |
| Initial load and every switch | Register target messages → persist → await `i18n.changeLanguage` → update `langAtom` → await the setup callback. Selecting the same language repeats the sequence. Calling the native `changeLanguage` directly bypasses persistence and atom updates                                      |
| Failure and concurrency       | A storage error or failed setup callback rejects the promise. Completed steps are not rolled back. By the time the callback runs, the language has changed. Switches are not queued, so `await` them sequentially when order matters                                                       |
| Calling `setupI18n` again     | The initial language is resolved again. Omitted `fallbackLocale`, `localeOptions`, `messages`, `storage` and `onLocaleChange` retain their previous values. A new `messages` map replaces the configured map without clearing registered resources, so old app-only keys may still resolve |
| Already initialized           | `i18n.init` runs only once. Changing `fallbackLocale` updates the atom and registers resources, but lookups still use the initial `fallbackLng`. `missingWarn` and `i18nextOptions` also apply only at first initialization                                                                |

## Development and maintenance

| Change                                                             | Files                                                                                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Initialization, registration, switch order, persistence and labels | [i18n.ts](./i18n.ts), [utils/helpers.ts](./utils/helpers.ts)                                                         |
| Language codes, defaults and setup options                         | [types.ts](./types.ts), [config/default.ts](./config/default.ts)                                                     |
| State subscriptions, derived selection and hook results            | [atoms/lang.ts](./atoms/lang.ts), [hooks/use-lang.ts](./hooks/use-lang.ts)                                           |
| Switcher, document language and React effects                      | [LangSwitch.tsx](./features/lang/LangSwitch.tsx), [LangEffect.tsx](./features/lang/LangEffect.tsx)                   |
| Shared messages and key types                                      | [zh-cn](./langs/zh-cn), [en-us](./langs/en-us), [langs/index.ts](./langs/index.ts), [types/i18n.ts](./types/i18n.ts) |
| New public API                                                     | Update [index.ts](./index.ts), the relevant types and both READMEs                                                   |

- **Add shared messages** with matching paths and interpolation names in both languages. Register new JSON groups for both languages in `langs/index.ts` and extend `I18n.LocaleMessages`. Most shared types derive from the Chinese resources.
- **Add a language** by extending `LangType`, `localeResources` and `defaultLangConfig.langOptions`. In each host, update the messages and `src/locales/langs/index.ts`, `defaultLangOptions` in `src/config.ts`, locale imports and mappings in `src/locales/antd.ts` and `src/locales/sync.ts`, and any validation of stored values.

## Verification

Run these commands at the monorepo root. The i18n tests cover message merging, language switching, and preference storage. The other checks cover shell and template types, scaffold copying, and aliases.

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/i18n
pnpm --filter @skyroc/web-admin-shell typecheck
pnpm --filter skyroc-admin typecheck
pnpm --filter create-skyroc test __tests__/create-admin-smoke.test.ts
pnpm --filter skyroc-admin dev
```

At the root of a generated standalone Admin project, run `pnpm typecheck` and `pnpm dev`. In either setup, open `/login` while signed out and switch from 中文 to English. The login form heading should change from “密码登录” to “Password Login”, the shared button from “确认” to “Confirm”, and `<html lang>` to `en-US`. Reload to verify that English persists.
