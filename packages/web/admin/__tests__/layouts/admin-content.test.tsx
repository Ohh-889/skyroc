// @vitest-environment jsdom
import { JotaiProvider } from '@skyroc/core-state';
import {
  RouterContextProvider,
  RouterProvider,
  createMemoryHistory,
  createRoute,
  createRouter,
  useLocation,
  useMatch,
  useRouterState
} from '@tanstack/react-router';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AdminLayoutProvider } from '@shell/layouts/context';
import { useMenus } from '@shell/layouts/features/menus/use-menus';
import * as routeHooks from '@shell/layouts/features/use-route';
import AdminContent from '@shell/layouts/modules/AdminContent';
import { useAdminTab } from '@shell/layouts/state/tabs/use-admin-tab';
import { useAdminState } from '@shell/layouts/state/use-admin-state';
import { defaultThemeSettings } from '@shell/theme/config';

import { setupLayout } from './state/layout-fixture';

const theme = {
  ...defaultThemeSettings,
  page: { ...defaultThemeSettings.page },
  tab: { ...defaultThemeSettings.tab, cache: false }
};

vi.mock('@shell/theme', () => ({ useSettingsTheme: () => theme }));

const ROUTES: Api.Route.BackendRoute[] = [
  { id: 'home', path: '/home' },
  { id: 'settings', path: '/settings' },
  { id: 'users', path: '/users', keepAlive: true },
  { id: 'detail', path: '/detail', keepAlive: true, tab: { multi: true } }
];

interface WrapperProps {
  /** Subtree that shares router and layout state. 共享路由和布局状态的子树。 */
  children: ReactNode;
}

const Editor = () => {
  const href = useLocation({ select: location => location.href });
  const pathname = useRouterState({ select: state => state.location.pathname });
  const detail = useMatch({ from: '/detail', shouldThrow: false, select: match => match.pathname });

  return (
    <section>
      <span>
        {pathname} {detail ? '详情编辑' : '普通编辑'}
      </span>
      <input aria-label={href} />
    </section>
  );
};

async function renderContent(initialPath: string, content?: ReactNode) {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const { routeTree } = setupLayout(ROUTES);
  routeTree.update({ component: AdminContent });
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    routeTree: routeTree.addChildren(
      ROUTES.map(route =>
        createRoute({
          component: Editor,
          getParentRoute: () => routeTree,
          path: route.path,
          staticData: route
        })
      )
    )
  });
  const Wrapper = (props: WrapperProps) => {
    const { children } = props;

    return (
      <JotaiProvider>
        <RouterContextProvider router={router}>{children}</RouterContextProvider>
      </JotaiProvider>
    );
  };

  await router.load();
  const menus = renderHook(useMenus, { wrapper: Wrapper });
  await act(() => menus.result.current.initMenus());
  const tabs = renderHook(useAdminTab, { wrapper: Wrapper });
  const state = renderHook(useAdminState, { wrapper: Wrapper });
  act(() => tabs.result.current.initTabStore());

  render(
    <JotaiProvider>
      <AdminLayoutProvider
        categoryKey="admin"
        content={content}
      >
        <RouterProvider router={router} />
      </AdminLayoutProvider>
    </JotaiProvider>
  );

  async function visit(path: string) {
    await act(() => router.navigate({ to: path }));
    const { fullPath, originPath } = tabs.result.current.route;
    act(() => tabs.result.current.addTab(fullPath, originPath));
  }

  return { state: state.result, tabs: tabs.result, visit };
}

afterEach(() => {
  theme.page.animate = true;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('AdminContent', () => {
  it('缓存页隐藏后保留草稿及自己的路由快照，未缓存页离开后销毁', async () => {
    const { visit } = await renderContent('/users');
    const users = screen.getByLabelText('/users');
    fireEvent.change(users, { target: { value: '用户草稿' } });

    await visit('/home');
    expect(users).not.toBeVisible();
    expect(screen.getByText('/users 普通编辑')).not.toBeVisible();
    const home = screen.getByLabelText('/home');
    expect(home).toBeVisible();
    expect(home.closest('[data-page-animation]')).toHaveAttribute('data-page-animation', 'fade-slide');

    await visit('/users');
    expect(home).not.toBeInTheDocument();
    expect(screen.getByLabelText('/users')).toBe(users);
    expect(users).toBeVisible();
    expect(users).toHaveValue('用户草稿');
  });

  it('多开页面按完整 URL 隔离草稿，关闭后台标签时只清理对应缓存', async () => {
    const { tabs, visit } = await renderContent('/detail?id=1');
    const first = screen.getByLabelText('/detail?id=1');
    fireEvent.change(first, { target: { value: '订单一' } });

    await visit('/detail?id=2');
    const second = screen.getByLabelText('/detail?id=2');
    expect(first).not.toBeVisible();
    expect(second).toHaveValue('');
    fireEvent.change(second, { target: { value: '订单二' } });

    await visit('/detail?id=1');
    expect(screen.getByLabelText('/detail?id=1')).toHaveValue('订单一');
    expect(second).toHaveValue('订单二');
    expect(second).not.toBeVisible();
    await act(() => tabs.current.removeTab('/detail?id=2'));
    expect(second).not.toBeInTheDocument();
    expect(first).toBeVisible();
  });

  it('单开页面只更新查询参数时复用当前实例', async () => {
    const { visit } = await renderContent('/users?page=1');
    const users = screen.getByLabelText('/users?page=1');
    fireEvent.change(users, { target: { value: '草稿' } });

    await visit('/users?page=2');
    expect(screen.getByLabelText('/users?page=2')).toBe(users);
    expect(users).toHaveValue('草稿');
  });

  it('刷新仅卸载活跃页面，重新挂载后其他标签仍保留编辑状态', async () => {
    theme.page.animate = false;
    const { state, visit } = await renderContent('/users');
    const users = screen.getByLabelText('/users');
    fireEvent.change(users, { target: { value: '用户草稿' } });
    await visit('/detail?id=4');
    const detail = screen.getByLabelText('/detail?id=4');
    expect(detail.closest('[data-page-animation]')).toHaveAttribute('data-page-animation', 'none');
    expect(screen.getByText('/detail 详情编辑')).toBeVisible();

    vi.useFakeTimers();
    act(() => {
      state.current.reloadPage();
    });
    expect(detail).not.toBeInTheDocument();
    expect(users).toHaveValue('用户草稿');
    await act(() => vi.advanceTimersByTimeAsync(40));
    expect(screen.getByLabelText('/detail?id=4')).not.toBe(detail);
    expect(users).toHaveValue('用户草稿');
  });

  it('多开页面缺少完整路径时以 pathname 作为缓存键', async () => {
    const readRoute = routeHooks.useRoute;
    vi.spyOn(routeHooks, 'useRoute').mockImplementation(() => ({ ...readRoute(), fullPath: '' }));

    await renderContent('/detail?id=1');

    const detail = screen.getByLabelText('/detail?id=1');
    expect(detail.closest('[data-keep-alive-key]')).toHaveAttribute('data-keep-alive-key', '/detail');
  });

  it('普通页缺少 pathname 时仍按原始路由区分实例，避免沿用前页草稿', async () => {
    const readRoute = routeHooks.useRoute;
    vi.spyOn(routeHooks, 'useRoute').mockImplementation(() => ({ ...readRoute(), pathname: '' }));
    const { visit } = await renderContent('/home', <input aria-label="备注" />);
    fireEvent.change(screen.getByLabelText('备注'), { target: { value: '原页面草稿' } });

    await visit('/settings');
    expect(screen.getByLabelText('备注')).toHaveValue('');
  });

  it('自定义内容插槽在普通与缓存页面中均优先于路由出口', async () => {
    const { visit } = await renderContent('/home', <article>自定义内容</article>);
    expect(screen.getByRole('article')).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

    await visit('/users');
    expect(screen.getByRole('article').closest('[data-keep-alive-key]')).toHaveAttribute(
      'data-keep-alive-key',
      '/users'
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
