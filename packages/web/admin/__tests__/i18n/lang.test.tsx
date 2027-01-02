import { addIcon } from '@iconify/react';
import { JotaiProvider, globalStore } from '@skyroc/core-state';
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  $t,
  LangEffect,
  LangSwitch,
  defaultLangConfig,
  fallbackLangAtom,
  getCurrentLang,
  getLangLabel,
  localeOptionsAtom,
  setLng,
  setupI18n,
  useLang
} from '@shell/i18n';

const initialLang = document.documentElement.lang;

beforeEach(async () => {
  await setupI18n({ defaultLocale: 'zh-CN', fallbackLocale: 'en-US', localeOptions: defaultLangConfig.langOptions });
});

afterEach(() => {
  document.documentElement.lang = initialLang;
});

describe('useLang', () => {
  it('共享语言状态与翻译同步，两个切换入口使用同一操作', async () => {
    const { result } = renderHook(useLang, { wrapper: JotaiProvider });

    expect(result.current.currentOption).toEqual({ key: 'zh-CN', label: '中文' });
    expect(result.current.fallbackLang).toBe('en-US');
    expect(result.current.isCurrentLang('zh-CN')).toBe(true);
    expect(result.current.setLocale).toBe(result.current.changeLocale);

    act(() => result.current.changeLocale('en-US'));
    await waitFor(() => expect(result.current.locale).toBe('en-US'));
    expect(result.current.isCurrentLang('zh-CN')).toBe(false);
    expect(result.current.currentOption).toEqual({ key: 'en-US', label: 'English' });
    expect($t('common.confirm')).toBe('Confirm');
  });

  it('显式传入空选项时不回填内置列表，也没有当前选项', async () => {
    await setupI18n({ localeOptions: [] });
    const { result } = renderHook(useLang, { wrapper: JotaiProvider });

    expect(result.current.localeOptions).toEqual([]);
    expect(result.current.currentOption).toBeUndefined();
  });

  it('atom 配置为空时读取宿主运行时配置', async () => {
    const localeOptions = [{ key: 'zh-CN' as const, label: '简体中文' }];
    await setupI18n({ fallbackLocale: 'zh-CN', localeOptions });
    globalStore.set(localeOptionsAtom, []);
    // @ts-expect-error Verify the runtime fallback when a JavaScript host supplies an empty string. JavaScript 宿主可能写入空字符串，验证此时的运行时回退。
    globalStore.set(fallbackLangAtom, '');
    const { result } = renderHook(useLang, { wrapper: JotaiProvider });

    expect(result.current.localeOptions).toEqual(localeOptions);
    expect(result.current.fallbackLang).toBe('zh-CN');
  });

  it('语言名称使用首个匹配项，缺失或空标签时显示语言代码', () => {
    expect(getLangLabel('en-US', defaultLangConfig.langOptions)).toBe('English');
    expect(getLangLabel('zh-CN', [])).toBe('zh-CN');
    expect(getLangLabel('en-US', [{ key: 'en-US', label: '' }, ...defaultLangConfig.langOptions])).toBe('en-US');
  });
});

describe('LangEffect', () => {
  it('挂载和切换时先同步文档语言再通知宿主，卸载后停止同步', async () => {
    const onLocaleChange = vi.fn(() => document.documentElement.lang);
    const { container, unmount } = render(<LangEffect onLocaleChange={onLocaleChange} />, { wrapper: JotaiProvider });

    expect(container).toBeEmptyDOMElement();
    expect(onLocaleChange).toHaveBeenCalledWith('zh-CN');
    expect(onLocaleChange).toHaveReturnedWith('zh-CN');
    await act(() => setLng('en-US'));
    expect(onLocaleChange).toHaveBeenLastCalledWith('en-US');
    expect(onLocaleChange).toHaveLastReturnedWith('en-US');

    unmount();
    await act(() => setLng('zh-CN'));
    expect(document.documentElement.lang).toBe('en-US');
    expect(onLocaleChange).toHaveBeenCalledTimes(2);
  });

  it('没有回调时仍设置文档语言，稍后传入的回调收到当前语言', () => {
    const { rerender } = render(<LangEffect />, { wrapper: JotaiProvider });
    expect(document.documentElement.lang).toBe('zh-CN');

    const onLocaleChange = vi.fn();
    rerender(<LangEffect onLocaleChange={onLocaleChange} />);
    expect(onLocaleChange).toHaveBeenCalledWith('zh-CN');
  });
});

describe('LangSwitch', () => {
  beforeEach(() => {
    // Register local icons up front to prevent requests to Iconify. 预注册本地图标，避免测试向 Iconify 发起请求。
    addIcon('heroicons:language', { body: '<path d="M0 0h1" />' });
  });

  it('展示当前语言和翻译提示，点击菜单后切换语言', async () => {
    render(<LangSwitch className="language" />, { wrapper: JotaiProvider });
    const button = screen.getByRole('button');
    expect(button).toHaveClass('language');
    fireEvent.mouseOver(button);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('切换语言');
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: '中文' })).toHaveClass('ant-dropdown-menu-item-selected');

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'English' }));
    await waitFor(() => expect(getCurrentLang()).toBe('en-US'));
    expect($t('icon.lang')).toBe('Switch Language');
  });

  it('隐藏时不显示按钮，禁用提示后仍能打开宿主自定义菜单', async () => {
    await setupI18n({ localeOptions: [{ key: 'en-US', label: '英文' }] });
    const { rerender } = render(<LangSwitch visible={false} />, { wrapper: JotaiProvider });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<LangSwitch showTooltip={false} />);
    fireEvent.mouseOver(screen.getByRole('button'));
    expect(await screen.findByRole('menuitem', { name: '英文' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: '中文' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
