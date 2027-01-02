import { createRootRoute } from '@tanstack/react-router';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createInstance } from 'i18next';
import { Provider, createStore } from 'jotai';
import type { PropsWithChildren, ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import SettingItem from '@shell/layouts/modules/theme-drawer/components/SettingItem';
import Appearance from '@shell/layouts/modules/theme-drawer/modules/appearance';
import ConfigOperation from '@shell/layouts/modules/theme-drawer/modules/ConfigOperation';
import ThemeGeneral from '@shell/layouts/modules/theme-drawer/modules/general/ThemeGeneral';
import ContentSettings from '@shell/layouts/modules/theme-drawer/modules/layout/ContentSettings';
import FooterSettings from '@shell/layouts/modules/theme-drawer/modules/layout/FooterSettings';
import HeaderSettings from '@shell/layouts/modules/theme-drawer/modules/layout/HeaderSettings';
import LayoutMode from '@shell/layouts/modules/theme-drawer/modules/layout/LayoutMode';
import SiderSettings from '@shell/layouts/modules/theme-drawer/modules/layout/SiderSettings';
import TabSettings from '@shell/layouts/modules/theme-drawer/modules/layout/TabSettings';
import ThemePreset from '@shell/layouts/modules/theme-drawer/modules/preset/ThemePreset';
import ThemeDrawer from '@shell/layouts/modules/theme-drawer/ThemeDrawer';
import { setupAdminLayouts } from '@shell/layouts/setup';
import { useAdminState } from '@shell/layouts/state/use-admin-state';
import { defaultThemeSettings, showErrorMessage, showSuccessMessage, themeSettingsAtom } from '@shell/theme';
import * as presets from '@shell/theme/presets';

vi.mock('@iconify/react', () => ({ Icon: 'span' }));
// Canceling Web Animations in happy-dom causes unhandled rejections. Test only visibility and interaction.
// happy-dom 取消 Web Animations 会触发未处理的拒绝。只测试显隐和交互。
const Content = vi.hoisted(() => (props: PropsWithChildren) => props.children);
vi.mock('motion/react', async importOriginal => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return { ...actual, AnimatePresence: Content, motion: { create: actual.motion.create, div: Content } };
});

vi.mock('@shell/theme/antd/ui', async importOriginal => ({
  ...(await importOriginal<typeof import('@shell/theme/antd/ui')>()),
  showErrorMessage: vi.fn(),
  showSuccessMessage: vi.fn()
}));

const i18n = createInstance();

beforeAll(async () => {
  await i18n.init({
    lng: 'zh',
    resources: {
      zh: { translation: { theme: { appearance: { preset: { dark: { name: '深色主题', desc: '适合夜间使用' } } } } } }
    },
    parseMissingKeyHandler: key => {
      if (key.startsWith('invalid.')) throw new Error('未加载语言包');
      return key;
    }
  });
  setupAdminLayouts({
    defaultHome: '/',
    defaultIcon: 'mdi:home',
    menuCategories: {},
    routeMode: 'static',
    routeTree: createRootRoute(),
    storage: { get: () => null, remove: vi.fn(), set: vi.fn() }
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.useRealTimers();
});

function renderSettings(node: ReactNode, overrides: Partial<Theme.ThemeSetting> = {}) {
  const store = createStore();
  store.set(themeSettingsAtom, { ...defaultThemeSettings, ...overrides });
  render(
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>{node}</I18nextProvider>
    </Provider>
  );
  return () => store.get(themeSettingsAtom);
}

// The SettingItem label and control are siblings in the same row. The label has no association with the input.
// SettingItem 的标签和控件是同一行的两个子节点，标签没有关联到输入框。
function settingRow(key: string) {
  return screen.getByText(`theme.${key}`).parentElement!.parentElement!;
}

function toggle(key: string) {
  fireEvent.click(within(settingRow(key)).getByRole('switch'));
}

function changeNumber(key: string, value: number | '') {
  fireEvent.change(within(settingRow(key)).getByRole('spinbutton'), { target: { value: String(value) } });
}

function selectOption(key: string, label: string) {
  fireEvent.mouseDown(within(settingRow(key)).getByRole('combobox'));
  fireEvent.click(screen.getByText(label));
}

describe('设置项', () => {
  it('隐藏整行时同时移除标签、后缀和控件', () => {
    const { container } = render(
      <SettingItem
        label="高度"
        show={false}
        suffix="像素"
      >
        <input />
      </SettingItem>
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('通用设置', () => {
  it('多语言和全局搜索可独立关闭，保留其他头部配置', () => {
    const settings = renderSettings(<ThemeGeneral />);
    toggle('general.multilingual.visible');
    toggle('general.globalSearch.visible');

    expect(settings().header).toEqual({
      ...defaultThemeSettings.header,
      globalSearch: { visible: false },
      multilingual: { visible: false }
    });
  });

  it('水印按需显示文本和时间设置，关闭后保留输入的内容和格式', () => {
    const settings = renderSettings(<ThemeGeneral />);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    toggle('general.watermark.visible');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '内部资料' } });
    toggle('general.watermark.enableCustomText');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    toggle('general.watermark.enableUserName');
    toggle('general.watermark.enableTime');
    selectOption('general.watermark.timeFormat', 'MM-DD HH:mm');
    toggle('general.watermark.visible');

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(settings().watermark).toEqual({
      ...defaultThemeSettings.watermark,
      enableCustomText: false,
      enableUserName: true,
      enableTime: true,
      text: '内部资料',
      timeFormat: 'MM-DD HH:mm',
      visible: false
    });
  });
});

describe('布局设置', () => {
  it('桌面端可切换布局并保留滚动模式，移动端忽略布局切换', () => {
    const settings = renderSettings(<LayoutMode />, { layout: { mode: 'vertical', scrollMode: 'wrapper' } });
    fireEvent.click(screen.getByText('theme.layout.layoutMode.horizontal'));
    expect(settings().layout).toEqual({ mode: 'horizontal', scrollMode: 'wrapper' });

    vi.stubGlobal('innerWidth', 375);
    fireEvent.resize(window);
    fireEvent.click(screen.getByText('theme.layout.layoutMode.vertical'));
    expect(settings().layout.mode).toBe('horizontal');
  });

  it('设置面包屑图标并隐藏面包屑后，保留图标偏好和头部高度', () => {
    const settings = renderSettings(<HeaderSettings />);
    changeNumber('layout.header.height', 72);
    changeNumber('layout.header.height', '');
    toggle('layout.header.breadcrumb.showIcon');
    toggle('layout.header.breadcrumb.visible');
    expect(screen.queryByText('theme.layout.header.breadcrumb.showIcon')).not.toBeInTheDocument();
    expect(settings().header).toEqual({
      ...defaultThemeSettings.header,
      height: 72,
      breadcrumb: { showIcon: false, visible: false }
    });
  });

  it('调整标签页模式、缓存、中键关闭和高度，隐藏时收起子项', () => {
    const settings = renderSettings(<TabSettings />);
    selectOption('layout.tab.mode.title', 'theme.layout.tab.mode.slider');
    toggle('layout.tab.cache');
    toggle('layout.tab.closeByMiddleClick');
    changeNumber('layout.tab.height', 52);
    changeNumber('layout.tab.height', '');
    toggle('layout.tab.visible');

    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    expect(settings().tab).toEqual({
      cache: false,
      closeTabByMiddleClick: true,
      height: 52,
      mode: 'slider',
      visible: false
    });
  });

  it('垂直布局只设置常规侧栏宽度，允许零值并忽略清空操作', () => {
    const settings = renderSettings(<SiderSettings />);
    expect(screen.queryByText('theme.layout.sider.mixWidth')).not.toBeInTheDocument();

    changeNumber('layout.sider.width', 210);
    changeNumber('layout.sider.width', '');
    changeNumber('layout.sider.collapsedWidth', 0);
    changeNumber('layout.sider.collapsedWidth', '');
    expect(settings().sider).toEqual({ ...defaultThemeSettings.sider, collapsedWidth: 0, width: 210 });
  });

  it('垂直混合布局支持三种宽度，清空输入时沿用已保存的值', () => {
    const settings = renderSettings(<SiderSettings />, { layout: { mode: 'vertical-mix', scrollMode: 'wrapper' } });
    expect(screen.queryByText('theme.layout.sider.width')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();

    const widths = { mixWidth: 110, mixCollapsedWidth: 48, mixChildMenuWidth: 222 };
    for (const [key, width] of Object.entries(widths)) {
      changeNumber(`layout.sider.${key}`, width);
      changeNumber(`layout.sider.${key}`, '');
    }
    expect(settings().sider).toEqual({ ...defaultThemeSettings.sider, ...widths });
  });

  it('混合导航可自动选中首个菜单，不显示独立子菜单宽度设置', () => {
    const settings = renderSettings(<SiderSettings />, {
      layout: { mode: 'top-hybrid-header-first', scrollMode: 'wrapper' }
    });
    expect(screen.queryByText('theme.layout.sider.mixChildMenuWidth')).not.toBeInTheDocument();
    toggle('layout.sider.autoSelectFirstMenu');
    expect(settings().sider.autoSelectFirstMenu).toBe(true);
  });

  it('顶部混合布局下可设置页脚高度、固定和右对齐，隐藏页脚时收起设置', () => {
    const settings = renderSettings(<FooterSettings />, {
      layout: { mode: 'top-hybrid-sidebar-first', scrollMode: 'wrapper' }
    });
    toggle('layout.footer.right');
    toggle('layout.footer.fixed');
    changeNumber('layout.footer.height', 64);
    changeNumber('layout.footer.height', '');
    toggle('layout.footer.visible');
    expect(screen.getAllByRole('switch')).toHaveLength(1);
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    expect(settings().footer).toEqual({ fixed: true, height: 64, right: false, visible: false });
  });

  it('外层滚动时可设置固定头部，停用动画后记住上次选择的过渡模式', () => {
    const settings = renderSettings(<ContentSettings />);
    expect(screen.queryByText('theme.layout.content.fixedHeaderAndTab')).not.toBeInTheDocument();

    selectOption('layout.content.scrollMode.title', 'theme.layout.content.scrollMode.wrapper');
    toggle('layout.content.fixedHeaderAndTab');
    selectOption('layout.content.page.mode.title', 'theme.layout.content.page.mode.zoom-out');
    toggle('layout.content.page.animate');

    expect(screen.queryByText('theme.layout.content.page.mode.title')).not.toBeInTheDocument();
    expect(settings()).toMatchObject({
      fixedHeaderAndTab: false,
      layout: { mode: 'vertical', scrollMode: 'wrapper' },
      page: { animate: false, animateMode: 'zoom-out' }
    });
  });
});

describe('外观设置', () => {
  it('深色模式隐藏侧栏反色开关，切换明暗不重置灰度和色弱偏好', () => {
    const settings = renderSettings(<Appearance />);
    toggle('layout.sider.inverted');
    toggle('appearance.grayscale');
    toggle('appearance.colourWeakness');
    fireEvent.click(document.querySelector('[icon="material-symbols:nightlight-rounded"]')!);

    expect(settings()).toMatchObject({
      colourWeakness: true,
      grayscale: true,
      sider: { ...defaultThemeSettings.sider, inverted: true },
      themeScheme: 'dark'
    });
    expect(screen.queryByText('theme.layout.sider.inverted')).not.toBeInTheDocument();
  });

  it('字号和圆角允许修改，清空时保留上次有效设置', () => {
    const settings = renderSettings(<Appearance />);
    changeNumber('appearance.themeBase.textSize', 18);
    changeNumber('appearance.themeBase.textSize', '');
    changeNumber('appearance.themeBase.radius', 0);
    changeNumber('appearance.themeBase.radius', '');
    expect(settings()).toMatchObject({ themeTextSize: 18, themeRadius: 0 });
  });

  it('启用推荐色和信息色跟随主色时锁定信息色选择器，保留原色', () => {
    const settings = renderSettings(<Appearance />);
    toggle('appearance.recommendColor');
    const follow = screen.getByRole('checkbox', { name: 'theme.appearance.themeColor.followPrimary' });
    fireEvent.click(follow);
    const info = settingRow('appearance.themeColor.info').querySelector('.ant-color-picker-trigger')!;
    fireEvent.click(info);

    expect(screen.queryByText('HEX')).not.toBeInTheDocument();
    expect(settings()).toMatchObject({
      isInfoFollowPrimary: true,
      recommendColor: true,
      otherColor: defaultThemeSettings.otherColor
    });

    fireEvent.click(follow);
    fireEvent.click(info);
    expect(screen.getByText('HEX')).toBeInTheDocument();
  });

  it('色板和手动输入只更新当前选中的颜色', () => {
    const settings = renderSettings(<Appearance />);
    fireEvent.click(settingRow('appearance.themeColor.success').querySelector('.ant-color-picker-trigger')!);
    fireEvent.click(document.querySelector('.ant-popover .ant-color-picker-trigger')!);
    expect(settings().otherColor).toEqual({ ...defaultThemeSettings.otherColor, success: '#3b82f6' });

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab12cd' } });
    expect(settings().otherColor).toEqual({ ...defaultThemeSettings.otherColor, success: '#ab12cd' });
    expect(settings().themeColor).toBe(defaultThemeSettings.themeColor);
  });
});

describe('配置操作', () => {
  it('复制当前配置时移除普通键名的引号，保留连字符键名和字符串值', async () => {
    vi.stubGlobal('isSecureContext', true);
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    renderSettings(<ConfigOperation />, { themeColor: '#a3c9ff' });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'theme.configOperation.copyConfig' }));
    });

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('themeColor:"#a3c9ff"'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('"base-text":'));
    expect(showSuccessMessage).toHaveBeenCalledWith('theme.configOperation.copySuccessMsg');
  });

  it('剪贴板拒绝写入时只提示失败', async () => {
    vi.stubGlobal('isSecureContext', true);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('拒绝写入'));
    renderSettings(<ConfigOperation />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'theme.configOperation.copyConfig' }));
    });

    expect(showErrorMessage).toHaveBeenCalledWith('theme.configOperation.copyFailedMsg');
    expect(showSuccessMessage).not.toHaveBeenCalled();
  });

  it('重置后恢复全部默认配置，再提示操作成功', () => {
    vi.useFakeTimers();
    const settings = renderSettings(<ConfigOperation />, { grayscale: true, themeRadius: 0, themeScheme: 'dark' });
    fireEvent.click(screen.getByRole('button', { name: 'theme.configOperation.resetConfig' }));

    expect(settings()).toEqual(defaultThemeSettings);
    expect(showSuccessMessage).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(showSuccessMessage).toHaveBeenCalledWith('theme.configOperation.resetSuccessMsg');
  });
});

describe('预设主题', () => {
  it('优先显示翻译，缺少翻译时显示预设的名称和说明', () => {
    renderSettings(<ThemePreset />);
    expect(screen.getByRole('heading', { name: '深色主题' })).toBeInTheDocument();
    expect(screen.getByText('适合夜间使用')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: presets.compact.name })).toBeInTheDocument();
    expect(screen.getByText(presets.compact.desc)).toBeInTheDocument();
  });

  it.each([
    ['无国际化键', ''],
    ['翻译抛错', 'invalid.preset']
  ])('%s时回退到预设的原始名称和说明', (_, i18nkey) => {
    const preset = { ...presets.getPreset('dark'), grayscale: true, i18nkey };
    vi.spyOn(presets, 'getAllPresets').mockReturnValue([preset]);
    renderSettings(<ThemePreset />);
    expect(screen.getByRole('heading', { name: preset.name })).toBeInTheDocument();
    expect(screen.getByText(preset.desc)).toBeInTheDocument();
  });

  it('应用紧凑预设时用默认值补全嵌套字段，不沿用上次的偏好', () => {
    const settings = renderSettings(<ThemePreset />, { grayscale: true, themeScheme: 'dark', themeTextSize: 20 });
    const compact = screen.getByRole('heading', { name: presets.compact.name }).parentElement!.parentElement!;
    fireEvent.click(within(compact).getByRole('button', { name: 'theme.appearance.preset.apply' }));

    expect(settings()).toMatchObject({
      footer: { ...defaultThemeSettings.footer, visible: false },
      grayscale: false,
      header: { breadcrumb: { showIcon: true, visible: false }, height: 48 },
      tab: { mode: 'button' },
      themeScheme: 'light',
      themeTextSize: defaultThemeSettings.themeTextSize
    });
    expect(showSuccessMessage).toHaveBeenCalledWith('theme.appearance.preset.applySuccess');
  });
});

const DrawerHost = () => {
  const { openThemeDrawer, themeDrawerVisible } = useAdminState();
  return (
    <>
      <button
        aria-expanded={themeDrawerVisible}
        type="button"
        onClick={openThemeDrawer}
      >
        打开设置
      </button>
      <ThemeDrawer />
    </>
  );
};

describe('主题抽屉', () => {
  it('从外观页打开，切换布局、通用和预设页，最后通过关闭按钮同步布局状态', async () => {
    renderSettings(<DrawerHost />);
    const open = screen.getByRole('button', { name: '打开设置' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(open);

    const drawer = within(await screen.findByRole('dialog'));
    expect(drawer.getByText('theme.appearance.themeSchema.title')).toBeInTheDocument();
    fireEvent.click(drawer.getByText('theme.tabs.layout'));
    expect(drawer.getByText('theme.layout.layoutMode.title')).toBeInTheDocument();
    expect(drawer.queryByText('theme.appearance.themeSchema.title')).not.toBeInTheDocument();
    fireEvent.click(drawer.getByText('theme.tabs.general'));
    expect(drawer.getByText('theme.general.watermark.title')).toBeInTheDocument();
    fireEvent.click(drawer.getByText('theme.tabs.preset'));
    expect(drawer.getByText('theme.appearance.preset.title')).toBeInTheDocument();

    expect(open).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(drawer.getByRole('button', { name: '' }));
    expect(open).toHaveAttribute('aria-expanded', 'false');
  });
});
