import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AdminEffect from '@shell/layouts/state/AdminEffect';
import MenuToggler from '@shell/layouts/state/menus/MenuToggler';
import { useAdminTab } from '@shell/layouts/state/tabs/use-admin-tab';
import { getVerticalMenuWidth, useAdminState } from '@shell/layouts/state/use-admin-state';
import { defaultThemeSettings } from '@shell/theme/config';

import { createLayoutContext, setupLayout } from './layout-fixture';

const theme = {
  ...defaultThemeSettings,
  layout: { ...defaultThemeSettings.layout, mode: 'horizontal' },
  page: { ...defaultThemeSettings.page },
  setThemeLayout: vi.fn()
};

vi.mock('@shell/theme', () => ({ useSettingsTheme: () => theme }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@iconify/react', () => import('./Icon'));

beforeEach(() => {
  vi.clearAllMocks();
  theme.page.animate = true;
  setupLayout();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useAdminState', () => {
  it('普通菜单跟随折叠宽度，混合菜单保持子菜单宽度', () => {
    const { sider } = theme;
    expect(getVerticalMenuWidth('vertical-mix', sider, true)).toBe(sider.mixChildMenuWidth);
    expect(getVerticalMenuWidth('vertical-hybrid-header-first', sider, false)).toBe(sider.mixChildMenuWidth);

    const { result } = renderHook(useAdminState, { wrapper: Provider });
    expect(result.current.verticalMenuWidth).toBe(sider.width);
    act(() => result.current.toggleSiderCollapse());
    expect(result.current.verticalMenuWidth).toBe(sider.collapsedWidth);
    act(() => result.current.setSiderCollapse(false));
    expect(result.current.verticalMenuWidth).toBe(sider.width);
  });

  it('独立管理主题抽屉、内容区全屏、水平滚动和混合菜单固定状态', () => {
    const { result } = renderHook(useAdminState, { wrapper: Provider });
    act(() => {
      result.current.openThemeDrawer();
      result.current.toggleFullContent();
      result.current.setContentXScrollable(true);
      result.current.setMixSiderFixed(true);
    });
    expect(result.current.adminState).toMatchObject({
      contentXScrollable: true,
      fullContent: true,
      mixSiderFixed: true,
      themeDrawerVisible: true
    });

    act(() => {
      result.current.closeThemeDrawer();
      result.current.toggleMixSiderFixed();
    });
    expect(result.current).toMatchObject({
      contentXScrollable: true,
      fullContent: true,
      mixSiderFixed: false,
      themeDrawerVisible: false
    });
  });

  it.each([
    { animate: true, duration: undefined, delay: 300 },
    { animate: true, duration: 120, delay: 120 },
    { animate: false, duration: 120, delay: 40 }
  ])('动画开关为 $animate，刷新 $delay 毫秒后重新显示页面', async ({ animate, delay, duration }) => {
    vi.useFakeTimers();
    theme.page.animate = animate;
    const { result } = renderHook(useAdminState, { wrapper: Provider });
    act(() => {
      result.current.reloadPage(duration);
    });

    await act(() => vi.advanceTimersByTimeAsync(delay - 1));
    expect(result.current.reloadFlag).toBe(false);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(result.current.reloadFlag).toBe(true);
  });
});

describe('MenuToggler', () => {
  it.each([
    [false, 'line-md:menu-fold-left', 'line-md:menu-fold-right'],
    [true, 'ph-caret-double-left-bold', 'ph-caret-double-right-bold']
  ] as const)('箭头模式为 %s 时点击切换展开与折叠图标', (arrowIcon, collapse, expand) => {
    render(
      <MenuToggler
        arrowIcon={arrowIcon}
        className="toggle-menu"
      />,
      { wrapper: Provider }
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('toggle-menu');
    expect(screen.getByRole('img')).toHaveAccessibleName(collapse);

    fireEvent.click(button);
    expect(screen.getByRole('img')).toHaveAccessibleName(expand);
    fireEvent.click(button);
    expect(screen.getByRole('img')).toHaveAccessibleName(collapse);
  });
});

describe('AdminEffect', () => {
  it('切到移动端备份布局并折叠菜单，恢复桌面宽度时还原设置并移除备份', async () => {
    vi.stubGlobal('innerWidth', 1200);
    const { storage, wrapper } = await createLayoutContext();
    const { result } = renderHook(useAdminState, { wrapper });
    render(<AdminEffect />, { wrapper });
    expect(theme.setThemeLayout).not.toHaveBeenCalled();

    vi.stubGlobal('innerWidth', 390);
    fireEvent(window, new Event('resize'));
    expect(storage.backupThemeSettingBeforeIsMobile).toEqual({ layout: 'horizontal', siderCollapse: false });
    expect(theme.setThemeLayout).toHaveBeenCalledExactlyOnceWith('vertical');
    expect(result.current).toMatchObject({ isMobile: true, siderCollapse: true });

    vi.stubGlobal('innerWidth', 1200);
    fireEvent(window, new Event('resize'));
    expect(result.current).toMatchObject({ isMobile: false, siderCollapse: false });
    expect(theme.setThemeLayout).toHaveBeenLastCalledWith('horizontal');
    expect(storage).not.toHaveProperty('backupThemeSettingBeforeIsMobile');
  });

  it('固定子菜单后立即保存，其他组件挂载时不重置', async () => {
    const { storage, wrapper } = await createLayoutContext();
    const { result } = renderHook(useAdminState, { wrapper });
    render(<AdminEffect />, { wrapper });

    act(() => result.current.setMixSiderFixed(true));
    expect(storage.mixSiderFixed).toBe('Y');

    delete storage.mixSiderFixed;
    renderHook(useAdminState, { wrapper });
    expect(result.current.mixSiderFixed).toBe(true);
  });

  it('页面离开时持久化最新侧栏状态和标签，卸载后不再写入', async () => {
    const { storage, wrapper } = await createLayoutContext();
    storage.mixSiderFixed = 'Y';
    const { result } = renderHook(useAdminState, { wrapper });
    const tabs = renderHook(useAdminTab, { wrapper });
    act(() => tabs.result.current.initTabStore());
    const { unmount } = render(<AdminEffect />, { wrapper });
    expect(result.current.mixSiderFixed).toBe(true);

    fireEvent(window, new Event('beforeunload'));
    expect(storage.globalTabs?.map(item => item.id)).toEqual(['/users']);
    expect(storage.mixSiderFixed).toBe('Y');

    act(() => result.current.toggleMixSiderFixed());
    fireEvent(window, new Event('beforeunload'));
    expect(storage.mixSiderFixed).toBe('N');

    unmount();
    delete storage.globalTabs;
    delete storage.mixSiderFixed;
    fireEvent(window, new Event('beforeunload'));
    expect(storage).toEqual({});
  });
});
