import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createContext, useContext } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GLOBAL_HEADER_MENU_ID, GLOBAL_SIDER_MENU_ID } from '@shell/layouts/constant';
import { AdminLayoutProvider } from '@shell/layouts/context';
import AdminMenu from '@shell/layouts/modules/admin-menu/AdminMenu';
import MenuPortal from '@shell/layouts/modules/admin-menu/components/MenuPortal';
import VerticalMenu from '@shell/layouts/modules/admin-menu/components/VerticalMenu';

const theme = {
  darkMode: false,
  header: { height: 56 },
  layout: { mode: 'vertical' },
  sider: { autoSelectFirstMenu: false, inverted: true, mixChildMenuWidth: 192, mixCollapsedWidth: 48, mixWidth: 80 },
  themeColor: '#1677ff'
};
const state = {
  isMobile: false,
  mixSiderFixed: false,
  siderCollapse: false,
  toggleMixSiderFixed: vi.fn(),
  toggleSiderCollapse: vi.fn(),
  verticalMenuWidth: 240
};
const home = { key: '/home', label: '首页', icon: <i title="首页图标" />, extra: '新' };
const user = { key: '/users', label: '用户列表' };
const roles = { key: '/roles', label: '角色' };
const users = { key: '/accounts', label: '账户管理', children: [user] };
const manage = { key: '/manage', label: '管理', children: [users, roles] };
const logs = { key: '/logs', label: '日志', children: [{ key: '/events', label: '事件' }] };
const menus = {
  activeFirstLevelMenuKey: '/manage',
  activeSecondLevelMenuKey: '/accounts',
  changeActiveFirstLevelMenuKey: vi.fn(),
  changeActiveSecondLevelMenuKey: vi.fn(),
  childLevelMenus: [user],
  drawerVisible: false,
  getFirstPageKey: vi.fn((_key: string): string | undefined => '/users'),
  firstLevelMenus: [home, { key: '/manage', label: '管理' }, { key: '/logs', label: '日志' }],
  menus: [home, { key: 'line', type: 'divider' }, manage, logs],
  openKeys: ['/manage', '/accounts'],
  route: { pathname: '/users' },
  routerPushByKey: vi.fn(),
  secondLevelMenus: [users, roles],
  selectedKey: ['/other'],
  setDrawerVisible: vi.fn()
};

vi.mock('@shell/theme', () => ({ useSettingsTheme: () => theme }));
vi.mock('@shell/layouts/state/menus/use-admin-menus', () => ({ useAdminMenus: () => menus }));
const Collapse = createContext(false);
vi.mock('@shell/layouts/state/use-admin-state', () => ({
  useAdminState: () => ({ ...state, siderCollapse: useContext(Collapse) || state.siderCollapse })
}));
vi.mock('@iconify/react', () => ({ Icon: 'span' }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

function verticalMenu(collapsed: boolean) {
  return (
    <Collapse value={collapsed}>
      <VerticalMenu />
    </Collapse>
  );
}
function managementGroup() {
  return screen.getByText('管理').closest('[role="menuitem"]');
}
beforeEach(() => {
  vi.clearAllMocks();
  theme.darkMode = false;
  theme.sider.autoSelectFirstMenu = false;
  state.mixSiderFixed = false;
  state.siderCollapse = false;
  menus.activeFirstLevelMenuKey = '/manage';
  menus.drawerVisible = false;
  menus.secondLevelMenus = [users, roles];
});

async function renderMenu(mode: UnionKey.ThemeLayoutMode, logo?: string) {
  theme.layout.mode = mode;
  await act(async () => {
    render(
      <AdminLayoutProvider
        categoryKey="admin"
        logoComponent={logo}
      >
        <header
          aria-label="顶部"
          id={GLOBAL_HEADER_MENU_ID}
        />
        <aside id={GLOBAL_SIDER_MENU_ID} />
        <AdminMenu />
      </AdminLayoutProvider>
    );
  });
  return {
    header: within(screen.getByRole('banner', { name: '顶部' })),
    sider: within(screen.getByRole('complementary'))
  };
}

describe('布局菜单', () => {
  it('水平布局将菜单挂到顶部，过滤根分隔项，选择叶节点直接导航', async () => {
    const { header, sider } = await renderMenu('horizontal');
    expect(sider.queryByRole('menu')).toBeNull();
    expect(header.queryByRole('separator')).toBeNull();
    fireEvent.click(header.getByText('首页'));
    expect(menus.routerPushByKey).toHaveBeenCalledExactlyOnceWith('/home');
  });

  it('垂直布局展开当前路径，折叠后重新展开可继续选择原有子项', async () => {
    const { sider } = await renderMenu('vertical');
    fireEvent.click(sider.getByText('用户列表'));
    expect(menus.routerPushByKey).toHaveBeenCalledWith('/users');
    const group = sider.getByText('管理').closest('[role="menuitem"]');
    expect(group).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(sider.getByText('管理'));
    expect(group).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(sider.getByText('管理'));
    expect(group).toHaveAttribute('aria-expanded', 'true');
  });

  it('侧栏收起时清空展开项，恢复时根据路由展开', async () => {
    theme.layout.mode = 'vertical';

    const { rerender } = render(verticalMenu(false));

    expect(managementGroup()).toHaveAttribute('aria-expanded', 'true');
    await act(async () => rerender(verticalMenu(true)));
    await waitFor(() => expect(screen.getByRole('menu').querySelector('[aria-expanded="true"]')).toBeNull());
    await act(async () => rerender(verticalMenu(false)));
    await waitFor(() => expect(managementGroup()).toHaveAttribute('aria-expanded', 'true'));
  });

  it('顶部优先布局区分叶节点、两级菜单和需要打开抽屉的三级菜单', async () => {
    menus.activeFirstLevelMenuKey = '/other';
    const { header, sider } = await renderMenu('top-hybrid-header-first');
    expect(sider.queryByText('管理')).not.toBeInTheDocument();
    expect(sider.getByText('角色')).toBeInTheDocument();
    fireEvent.click(header.getByText('首页'));
    expect(menus.routerPushByKey).toHaveBeenCalledExactlyOnceWith('/home');
    fireEvent.click(header.getByText('日志'));
    expect(menus.changeActiveFirstLevelMenuKey).toHaveBeenLastCalledWith('/logs');
    expect(menus.setDrawerVisible).not.toHaveBeenCalled();
    fireEvent.click(header.getByText('管理'));
    expect(menus.changeActiveSecondLevelMenuKey).toHaveBeenCalledWith('/accounts');
    expect(menus.setDrawerVisible).toHaveBeenCalledWith(true);
    expect(menus.routerPushByKey).toHaveBeenCalledOnce();
  });

  it('侧栏优先布局在顶部展示二级菜单，一级叶节点从侧栏直接跳转', async () => {
    const { header, sider } = await renderMenu('top-hybrid-sidebar-first');
    fireEvent.click(header.getByText('角色'));
    expect(menus.routerPushByKey).toHaveBeenCalledWith('/roles');
    fireEvent.click(sider.getByText('管理'));
    expect(menus.changeActiveFirstLevelMenuKey).toHaveBeenCalledWith('/manage');
    expect(sider.getByText('新')).toBeInTheDocument();
    fireEvent.click(sider.getByText('首页'));
    expect(menus.routerPushByKey).toHaveBeenLastCalledWith('/home');
  });

  it('开启自动选择后，混合布局点击一级菜单直接进入第一个页面', async () => {
    theme.sider.autoSelectFirstMenu = true;
    menus.activeFirstLevelMenuKey = '/other';
    const { header } = await renderMenu('vertical-hybrid-header-first');
    fireEvent.click(header.getByText('管理'));
    expect(menus.getFirstPageKey).toHaveBeenCalledWith('/manage');
    expect(menus.routerPushByKey).toHaveBeenCalledExactlyOnceWith('/users');
    expect(menus.setDrawerVisible).not.toHaveBeenCalled();
  });

  it('自动选择在侧栏优先布局生效，没有可选页面时只切换菜单', async () => {
    theme.sider.autoSelectFirstMenu = true;
    const { sider } = await renderMenu('top-hybrid-sidebar-first');
    fireEvent.click(sider.getByText('管理'));
    expect(menus.routerPushByKey).toHaveBeenCalledExactlyOnceWith('/users');
    menus.getFirstPageKey.mockReturnValueOnce(undefined);
    fireEvent.click(sider.getByText('日志'));
    expect(menus.changeActiveFirstLevelMenuKey).toHaveBeenLastCalledWith('/logs');
    expect(menus.routerPushByKey).toHaveBeenCalledOnce();
  });

  it('纵向混合布局不提供自动选择设置，点击后只展开子菜单', async () => {
    theme.sider.autoSelectFirstMenu = true;
    const { sider } = await renderMenu('vertical-mix');
    fireEvent.click(sider.getByText('管理', { selector: 'p' }));
    expect(menus.setDrawerVisible).toHaveBeenCalledWith(true);
    expect(menus.routerPushByKey).not.toHaveBeenCalled();
  });

  it('纵向混合菜单可展开、固定子菜单，离开后重置一级选择', async () => {
    menus.drawerVisible = true;
    const { sider } = await renderMenu('vertical-mix', '平台');
    expect(sider.getByText('平台')).toBeInTheDocument();
    const title = sider.getByRole('heading', { name: '管理' });
    expect(title.closest('header')?.parentElement).toHaveStyle({ width: '192px' });
    fireEvent.click(sider.getByText('管理', { selector: 'p' }));
    expect(menus.setDrawerVisible).toHaveBeenCalledWith(true);
    fireEvent.click(within(title.closest('header')!).getByRole('button'));
    expect(state.toggleMixSiderFixed).toHaveBeenCalledOnce();
    fireEvent.mouseLeave(title);
    expect(menus.setDrawerVisible).toHaveBeenLastCalledWith(false);
    expect(menus.changeActiveFirstLevelMenuKey).toHaveBeenLastCalledWith();
  });

  it('混合布局的二级侧栏收起后隐藏额外信息，固定时保留三级菜单', async () => {
    theme.darkMode = true;
    state.mixSiderFixed = true;
    state.siderCollapse = true;
    const { sider } = await renderMenu('vertical-hybrid-header-first');
    const title = sider.getByRole('heading', { name: '账户管理' });
    expect(title.closest('header')?.parentElement).toHaveStyle({ width: '192px' });
    fireEvent.click(sider.getByText('角色'));
    expect(menus.changeActiveSecondLevelMenuKey).toHaveBeenCalledWith('/roles');
    fireEvent.click(sider.getByText('用户列表'));
    expect(menus.routerPushByKey).toHaveBeenLastCalledWith('/users');
    fireEvent.mouseLeave(title);
    expect(menus.changeActiveFirstLevelMenuKey).not.toHaveBeenCalled();
  });

  it('没有子菜单时固定侧栏也不占用抽屉宽度', async () => {
    state.siderCollapse = true;
    state.mixSiderFixed = true;
    menus.secondLevelMenus = [];
    const { sider } = await renderMenu('vertical-mix');
    expect(sider.getByTitle('首页图标')).toHaveClass('text-icon-small');
    expect(sider.queryByText('新')).toBeNull();
    expect(sider.getByRole('heading').closest('header')?.parentElement).toHaveStyle({ width: '0px' });
  });

  it('菜单传送到指定节点，目标元素更换后移除旧内容', () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    second.id = 'new-sider';
    const { rerender } = render(<MenuPortal container={first}>菜单</MenuPortal>);
    expect(first).toHaveTextContent('菜单');
    rerender(<MenuPortal container={second}>菜单</MenuPortal>);
    expect(first).toBeEmptyDOMElement();
    expect(second).toHaveTextContent('菜单');
  });
});
