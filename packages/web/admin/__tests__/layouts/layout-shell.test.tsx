import { getStorage } from '@skyroc/core-state';
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { AdminLayout, setupAdminLayouts, useAdminState } from '@shell/layouts';
import { AdminLayoutProvider } from '@shell/layouts/context';
import AdminHeader from '@shell/layouts/modules/admin-header/AdminHeader';
import AdminFooter from '@shell/layouts/modules/AdminFooter';
import LayoutLogo from '@shell/layouts/modules/shared/logo';
import { ADMIN_LAYOUTS_STORAGE, getAdminLayoutsOptions, getDefaultMenuCategoryKey } from '@shell/layouts/setup';
import { defaultThemeSettings, useSettingsTheme } from '@shell/theme';

import { createLayoutContext, setupLayout } from './state/layout-fixture';

vi.mock('@iconify/react', () => import('./state/Icon'));

const i18n = createInstance();
const routes: Api.Route.BackendRoute[] = [
  { id: 'home', path: '/home', title: '首页' },
  {
    id: 'manage',
    path: '/manage',
    title: '管理',
    children: [
      {
        id: 'users',
        path: '/users',
        title: '用户',
        menu: { icon: 'mdi:user' },
        children: [{ id: 'roles', path: '/roles', title: '角色' }]
      }
    ]
  },
  { id: 'detail', path: '/detail', title: '用户详情', menu: { activeMenu: '/users', hide: true } },
  { id: 'missing', path: '/missing', title: '失效', menu: { activeMenu: '/removed', hide: true } }
];

beforeAll(async () => {
  await i18n.init({ lng: 'zh', resources: { zh: { translation: {} } } });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function createShell(mode: UnionKey.ThemeLayoutMode, path: string, fixed = false) {
  const { storage, wrapper } = await createLayoutContext(path, routes);
  storage.mixSiderFixed = fixed ? 'Y' : 'N';
  const theme = renderHook(useSettingsTheme, { wrapper });
  const { header, layout, page, tab } = defaultThemeSettings;
  act(() =>
    theme.result.current.setSettings({
      ...defaultThemeSettings,
      header: { ...header, globalSearch: { visible: false } },
      layout: { ...layout, mode },
      page: { ...page, animate: false },
      tab: { ...tab, visible: false }
    })
  );
  const { result } = renderHook(useAdminState, { wrapper });
  act(() =>
    result.current.setAdminState({ siderCollapse: false, themeDrawerVisible: false, contentXScrollable: false })
  );
  return { result, wrapper };
}

describe('布局与宿主的集成', () => {
  it('未配置分类时使用 admin，持久化读写和删除委托给宿主', () => {
    const { storage } = setupLayout();
    setupAdminLayouts({ ...getAdminLayoutsOptions(), menuCategories: {} });
    expect(getDefaultMenuCategoryKey()).toBe('admin');
    const adapter = getStorage(ADMIN_LAYOUTS_STORAGE);
    adapter.setItem('mixSiderFixed', 'Y');
    expect(storage.mixSiderFixed).toBe('Y');
    expect(adapter.getItem('mixSiderFixed')).toBe('Y');
    adapter.removeItem('mixSiderFixed');
    expect(storage).not.toHaveProperty('mixSiderFixed');
  });

  it.each([
    { mode: 'top-hybrid-header-first', path: '/home', fixed: false, width: 0, collapsed: 0 },
    { mode: 'top-hybrid-header-first', path: '/detail', fixed: false, width: 248, collapsed: 64 },
    { mode: 'vertical-hybrid-header-first', path: '/home', fixed: true, width: 0, collapsed: 0 },
    { mode: 'vertical-hybrid-header-first', path: '/detail', fixed: true, width: 290, collapsed: 264 },
    { mode: 'vertical-mix', path: '/detail', fixed: true, width: 290, collapsed: 264 },
    { mode: 'top-hybrid-sidebar-first', path: '/detail', fixed: false, width: 90, collapsed: 64 },
    { mode: 'vertical', path: '/detail', fixed: false, width: 248, collapsed: 64 }
  ] as const)('$mode 在 $path 根据菜单层级与固定状态计算侧栏宽度', async ({ collapsed, fixed, mode, path, width }) => {
    const { result, wrapper } = await createShell(mode, path, fixed);
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <AdminLayout
          logoTitle="控制台"
          content="工作区"
          footer={<AdminFooter />}
        />
      </I18nextProvider>,
      { wrapper }
    );
    const layout = container.querySelector('section');
    expect(layout).toHaveStyle({ '--soy-sider-width': `${width}px`, '--soy-sider-collapsed-width': `${collapsed}px` });
    const main = screen.getByRole('main');
    expect(main).toHaveTextContent('工作区');
    expect(main).not.toHaveClass('overflow-x-hidden');
    act(() => result.current.setContentXScrollable(true));
    expect(main).toHaveClass('overflow-x-hidden');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: /Copyright MIT/ })).toHaveAttribute('rel', 'noopener noreferrer');
    await act(async () => {
      await vi.dynamicImportSettled();
    });
  });
});

describe('页头与面包屑', () => {
  it('隐藏详情页显示所属菜单路径，末级没有链接，点击主题按钮打开抽屉', async () => {
    const { result, wrapper } = await createShell('vertical', '/detail');
    render(
      <I18nextProvider i18n={i18n}>
        <AdminLayoutProvider
          categoryKey="admin"
          headerLeftActions="左侧"
          headerMiddleActions="中间"
          headerRightActions="右侧"
        >
          <AdminHeader />
        </AdminLayoutProvider>
      </I18nextProvider>,
      { wrapper }
    );
    expect(screen.getByText('首页').closest('a')).toHaveAttribute('href', '/home');
    expect(screen.getByText('管理').closest('a')).toHaveAttribute('href', '/manage');
    expect(screen.getByText('用户').closest('a')).toHaveAttribute('href', '/users');
    expect(screen.getByText('用户详情').closest('a')).toBeNull();
    expect(screen.getByRole('img', { name: 'mdi:user' })).toBeInTheDocument();
    expect(document.body).toHaveTextContent(/左侧.*中间.*右侧/);
    fireEvent.click(screen.getByRole('button', { name: 'majesticons:color-swatch-line' }));
    expect(result.current.themeDrawerVisible).toBe(true);
  });

  it('面包屑和图标按主题设置显示', async () => {
    const { wrapper } = await createShell('vertical', '/detail');
    const theme = renderHook(useSettingsTheme, { wrapper });
    render(
      <I18nextProvider i18n={i18n}>
        <AdminHeader />
      </I18nextProvider>,
      { wrapper }
    );
    const { header } = theme.result.current;
    act(() =>
      theme.result.current.setSettings({ header: { ...header, breadcrumb: { visible: true, showIcon: false } } })
    );
    expect(screen.getByText('用户详情')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'mdi:user' })).toBeNull();
    act(() =>
      theme.result.current.setSettings({ header: { ...header, breadcrumb: { visible: false, showIcon: true } } })
    );
    expect(screen.queryByText('用户详情')).toBeNull();
  });

  it.each(['/home', '/missing'])('在 %s 去重首页，跳过已失效的父级链接', async path => {
    const { wrapper } = await createShell('vertical', path);
    render(
      <I18nextProvider i18n={i18n}>
        <AdminHeader />
      </I18nextProvider>,
      { wrapper }
    );
    expect(screen.getAllByText('首页')).toHaveLength(1);
    expect(Boolean(screen.queryByText('失效'))).toBe(path === '/missing');
    expect(document.querySelector('a[href="/removed"]')).toBeNull();
  });

  it('移动端隐藏面包屑和全屏入口，保留语言切换', async () => {
    vi.stubGlobal('innerWidth', 390);
    const { wrapper } = await createShell('vertical', '/detail');
    render(
      <I18nextProvider i18n={i18n}>
        <AdminHeader />
      </I18nextProvider>,
      { wrapper }
    );
    fireEvent(window, new Event('resize'));
    expect(screen.queryByText('用户详情')).toBeNull();
    expect(screen.queryByRole('button', { name: 'gridicons:fullscreen' })).toBeNull();
    expect(screen.getByRole('button', { name: 'heroicons:language' })).toBeInTheDocument();
  });

  it('无品牌内容时不留空链接，指定图标与地址时可省略标题', async () => {
    const { wrapper } = await createShell('horizontal', '/home');
    const { rerender } = render(<LayoutLogo />, { wrapper });
    expect(screen.queryByRole('link')).toBeNull();
    rerender(
      <LayoutLogo
        logo="站点"
        to="/home"
      />
    );
    expect(screen.getByRole('link', { name: '站点' })).toHaveAttribute('href', '/home');
    expect(screen.queryByRole('heading')).toBeNull();
  });
});
