import { createInstance } from 'i18next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { LangType } from '@shell/i18n';

// Use a fresh i18next instance per test to isolate initialization options, resources, and module settings.
// 每个用例使用独立的真实 i18next 实例，隔离首次初始化选项、资源和模块级运行配置。
beforeEach(() => {
  vi.resetModules();
  vi.doMock('i18next', () => ({ default: createInstance() }));
});

afterEach(() => {
  vi.doUnmock('i18next');
  vi.restoreAllMocks();
});

describe('语言初始化与翻译', () => {
  it('没有存储适配器时使用默认中文，仍可通过英文资源插值', async () => {
    const { $t, getCurrentLang, getLangFromStorage, i18n, reactI18nextInstance, saveLangToStorage, setupI18n } =
      await import('@shell/i18n');

    expect(getCurrentLang()).toBe('zh-CN');
    await setupI18n();

    expect(reactI18nextInstance).toBe(i18n);
    expect($t('common.confirm')).toBe('确认');
    expect($t('datatable.itemCount', { lng: 'en-US', total: 3 })).toBe('Total 3 items');
    saveLangToStorage('en-US');
    expect(getLangFromStorage()).toBeNull();
    expect(getCurrentLang()).toBe('zh-CN');
  });

  it.each([
    { expected: 'en-US', saved: 'en-US' },
    { expected: 'zh-CN', saved: null }
  ] as const)('持久化值为 $saved 时初始化为 $expected', async ({ expected, saved }) => {
    const { getCurrentLang, getLangFromStorage, setupI18n } = await import('@shell/i18n');
    const storage = { getLocale: () => saved, setLocale: vi.fn() };
    await setupI18n({ storage });

    expect(getLangFromStorage()).toBe(saved);
    expect(getCurrentLang()).toBe(expected);
    expect(storage.setLocale).toHaveBeenCalledWith(expected);
  });

  it('显式语言优先于持久化值，单独保存偏好不会切换语言', async () => {
    const { getCurrentLang, saveLangToStorage, setupI18n } = await import('@shell/i18n');
    const storage = { getLocale: vi.fn(() => 'en-US' as const), setLocale: vi.fn() };
    await setupI18n({ defaultLocale: 'zh-CN', storage });

    expect(storage.getLocale).not.toHaveBeenCalled();
    expect(storage.setLocale).toHaveBeenCalledWith('zh-CN');
    saveLangToStorage('en-US');
    expect(storage.setLocale).toHaveBeenLastCalledWith('en-US');
    expect(getCurrentLang()).toBe('zh-CN');
  });

  it('应用文案深度覆盖共享文案，保留同级键并预注册回退语言', async () => {
    const { $t, setLng, setupI18n } = await import('@shell/i18n');
    await setupI18n({
      messages: {
        'en-US': { page: { title: 'Orders' } },
        'zh-CN': { common: { yesOrNo: { yes: '同意' } } }
      }
    });

    expect($t('common.yesOrNo.yes')).toBe('同意');
    expect($t('common.yesOrNo.no')).toBe('否');
    expect($t('page.title')).toBe('Orders');
    expect($t('page.missing', '暂无数据')).toBe('暂无数据');
    await setLng('en-US');
    expect($t('common.confirm')).toBe('Confirm');
    await setLng('zh-CN');
    expect($t('common.yesOrNo.yes')).toBe('同意');
  });

  it('开启缺失警告时只报告带点的缺失键，忽略普通文本和已有键', async () => {
    const { $t, setupI18n } = await import('@shell/i18n');
    await setupI18n({ missingWarn: true });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    $t('纯文本');
    $t('common.confirm');
    $t('page.unknown', '默认文案');

    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('page.unknown'));
  });

  it('允许宿主覆盖 i18next 初始化选项，重复配置不会重新初始化', async () => {
    const { $t, i18n, setupI18n } = await import('@shell/i18n');
    const init = vi.spyOn(i18n, 'init');
    await setupI18n({
      fallbackLocale: 'zh-CN',
      i18nextOptions: { interpolation: { escapeValue: true } },
      messages: { 'zh-CN': { page: { title: '{{name}}' } } }
    });
    await setupI18n({ fallbackLocale: 'en-US', i18nextOptions: { interpolation: { escapeValue: false } } });

    expect(init).toHaveBeenCalledOnce();
    expect($t('page.title', { name: '<b>' })).toBe('&lt;b&gt;');
    expect($t('common.confirm', { lng: 'en-US' })).toBe('Confirm');
  });
});

describe('语言切换', () => {
  it('先保存语言，再以新翻译通知 atom 订阅者，最后等待宿主回调完成', async () => {
    const { $t, getCurrentLang, langAtom, setLng, setupI18n } = await import('@shell/i18n');
    const { globalStore } = await import('@skyroc/core-state');
    const events: string[] = [];
    const callback = Promise.withResolvers<void>();
    const storage = {
      getLocale: () => null,
      setLocale(lang: LangType) {
        events.push(`保存 ${lang}，当前 ${getCurrentLang()}`);
      }
    };

    await setupI18n({
      async onLocaleChange(lang) {
        if (lang === 'en-US') await callback.promise;
        events.push(`回调 ${lang}，当前 ${globalStore.get(langAtom)}`);
      },
      storage
    });
    expect(events).toEqual(['保存 zh-CN，当前 zh-CN', '回调 zh-CN，当前 zh-CN']);
    events.length = 0;
    const unsubscribe = globalStore.sub(langAtom, () => events.push(`订阅 ${$t('common.confirm')}`));
    try {
      const switching = setLng('en-US').then(() => events.push('完成'));
      await vi.waitFor(() => expect(globalStore.get(langAtom)).toBe('en-US'));
      expect(events).toEqual(['保存 en-US，当前 zh-CN', '订阅 Confirm']);
      callback.resolve();
      await switching;
      expect(events.slice(-2)).toEqual(['回调 en-US，当前 en-US', '完成']);
    } finally {
      unsubscribe();
    }
  });

  it('重新初始化保留先前的适配器和回调，即便语言相同也重复加载', async () => {
    const { getCurrentLang, setupI18n } = await import('@shell/i18n');
    const onLocaleChange = vi.fn();
    const storage = { getLocale: () => 'en-US' as const, setLocale: vi.fn() };
    await setupI18n({ onLocaleChange, storage });
    await setupI18n();

    expect(getCurrentLang()).toBe('en-US');
    expect(storage.setLocale).toHaveBeenCalledTimes(2);
    expect(onLocaleChange).toHaveBeenCalledTimes(2);
    expect(onLocaleChange).toHaveBeenLastCalledWith('en-US');
  });

  it('保存失败时中止切换，不更新翻译、atom 或通知宿主', async () => {
    const { getCurrentLang, langAtom, loadLocaleMessages, setupI18n } = await import('@shell/i18n');
    const { globalStore } = await import('@skyroc/core-state');
    const onLocaleChange = vi.fn();
    const setLocale = vi.fn();
    await setupI18n({ onLocaleChange, storage: { getLocale: () => null, setLocale } });
    setLocale.mockImplementationOnce(() => {
      throw new Error('保存失败');
    });

    await expect(loadLocaleMessages('en-US')).rejects.toThrow('保存失败');
    expect(getCurrentLang()).toBe('zh-CN');
    expect(globalStore.get(langAtom)).toBe('zh-CN');
    expect(onLocaleChange).toHaveBeenCalledOnce();
  });

  it('宿主回调失败时向调用方传递错误，保留已经完成的切换', async () => {
    const { $t, langAtom, setLng, setupI18n } = await import('@shell/i18n');
    const { globalStore } = await import('@skyroc/core-state');
    const onLocaleChange = vi.fn<() => Promise<void>>();
    await setupI18n({ onLocaleChange });
    onLocaleChange.mockRejectedValueOnce(new Error('同步失败'));

    await expect(setLng('en-US')).rejects.toThrow('同步失败');
    expect($t('common.confirm')).toBe('Confirm');
    expect(globalStore.get(langAtom)).toBe('en-US');
  });
});
