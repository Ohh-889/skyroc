import { JotaiProvider } from '@skyroc/core-state';
import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter
} from '@tanstack/react-router';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi } from 'vitest';

import { useMenus } from '@shell/layouts/features/menus/use-menus';
import { setupAdminLayouts } from '@shell/layouts/setup';

interface WrapperProps {
  /** Test subtree that shares layout state and an in-memory router. 共享布局状态和内存路由的测试子树。 */
  children: ReactNode;
}

export function setupLayout(routes: Api.Route.BackendRoute[] = []) {
  const storage: Partial<StorageType.Local> = {};
  const routeTree = createRootRoute();

  setupAdminLayouts({
    defaultHome: '/home',
    defaultIcon: 'mdi:menu',
    loadDynamicRoutes: async () => ({ routes }),
    menuCategories: { admin: { key: 'admin', layout: 'admin' } },
    routeMode: 'dynamic',
    routeTree,
    storage: {
      get: key => storage[key] ?? null,
      remove: key => {
        delete storage[key];
      },
      set: (key, value) => {
        storage[key] = value;
      }
    }
  });

  return { routeTree, storage };
}

export const TAB_ROUTES: Api.Route.BackendRoute[] = [
  { id: 'home', path: '/home', title: '首页' },
  { id: 'users', path: '/users', title: '用户' },
  { id: 'logs', path: '/logs', title: '日志', i18nKey: 'route.logs' },
  { id: 'detail', path: '/detail', title: '详情', tab: { multi: true } }
];

export async function createLayoutContext(path = '/users', routes = TAB_ROUTES) {
  const { routeTree, storage } = setupLayout(routes);
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createRouter({
    history,
    routeTree: routeTree.addChildren(
      routes.map(route => createRoute({ getParentRoute: () => routeTree, path: route.path }))
    )
  });
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(undefined);
  const Wrapper = (props: WrapperProps) => {
    const { children } = props;

    return (
      <JotaiProvider>
        <RouterContextProvider router={router}>{children}</RouterContextProvider>
      </JotaiProvider>
    );
  };

  async function visit(nextPath: string) {
    history.push(nextPath);
    await act(() => router.load());
  }

  await router.load();
  const { result, unmount } = renderHook(useMenus, { wrapper: Wrapper });
  await act(() => result.current.initMenus());
  unmount();

  return { navigate, storage, visit, wrapper: Wrapper };
}
