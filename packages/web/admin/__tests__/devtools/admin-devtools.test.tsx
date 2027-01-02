import type { TanStackDevtoolsReactInit } from '@tanstack/react-devtools';
import { QueryClient } from '@tanstack/react-query';
import type { DevtoolsPanelOptions } from '@tanstack/react-query-devtools';
import { createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { createStore } from 'jotai';
import type { DevToolsProps } from 'jotai-devtools';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminDevtools } from '@shell/devtools';
import type { AdminDevtoolsProps } from '@shell/devtools';

// Mock the render entry point to check plugin registration and instance wiring without rendering third-party
// panels in tests.
// 第三方面板在测试模式下不会渲染，替换渲染入口以验证插件注册和实例传递。
const panels = vi.hoisted(() => ({
  jotai: vi.fn((_props: DevToolsProps) => <span>Jotai</span>),
  query: vi.fn((_props: DevtoolsPanelOptions) => <span>Query</span>),
  router: vi.fn((_props: Pick<AdminDevtoolsProps, 'router'>) => <span>Router</span>)
}));

vi.mock('@tanstack/react-devtools', () => ({
  TanStackDevtools: (props: TanStackDevtoolsReactInit) => {
    const { config, plugins } = props;

    return (
      <section
        aria-label="TanStack"
        data-position={config?.position}
        data-theme={config?.theme}
      >
        {plugins?.map(plugin => (
          <div
            data-testid={plugin.id}
            key={plugin.id}
          >
            {typeof plugin.render !== 'function' && plugin.render}
          </div>
        ))}
      </section>
    );
  }
}));

vi.mock('@tanstack/react-query-devtools', () => ({ ReactQueryDevtoolsPanel: panels.query }));
vi.mock('@tanstack/react-router-devtools', () => ({ TanStackRouterDevtoolsPanel: panels.router }));
vi.mock('jotai-devtools', () => ({ DevTools: panels.jotai }));

const connect = vi.fn(() => ({ init: vi.fn(), send: vi.fn(), subscribe: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('__REDUX_DEVTOOLS_EXTENSION__', { connect });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AdminDevtools', () => {
  it('未传入实例时仅加载 Jotai 面板并使用默认时间线名称', async () => {
    render(<AdminDevtools />);

    const inspector = await screen.findByText('Jotai');
    expect(inspector.parentElement).toHaveAttribute('data-position', 'bottom-left');
    expect(connect).toHaveBeenCalledWith({ name: 'skyroc-admin' });
    expect(screen.queryByRole('region', { name: 'TanStack' })).not.toBeInTheDocument();
  });

  it('先注册 Router 再注册 Query，切换插件时保留对应的宿主实例', async () => {
    const router = createRouter({ history: createMemoryHistory(), routeTree: createRootRoute() });
    const queryClient = new QueryClient();
    const { container, rerender } = render(
      <AdminDevtools
        config={{ jotai: false }}
        queryClient={queryClient}
        router={router}
      />
    );

    const shell = await screen.findByRole('region', { name: 'TanStack' });
    expect(shell).toHaveAttribute('data-position', 'bottom-right');
    expect(await screen.findByText('Router')).toBeInTheDocument();
    expect(await screen.findByText('Query')).toBeInTheDocument();
    expect(shell).toHaveTextContent('RouterQuery');
    expect(panels.router.mock.lastCall?.[0].router).toBe(router);
    expect(panels.query.mock.lastCall?.[0].client).toBe(queryClient);

    rerender(
      <AdminDevtools
        config={{ jotai: false, router: false }}
        queryClient={queryClient}
        router={router}
      />
    );
    expect(screen.queryByTestId('tanstack-router')).not.toBeInTheDocument();
    expect(screen.getByTestId('tanstack-query')).toHaveTextContent('Query');

    rerender(
      <AdminDevtools
        config={{ jotai: false, query: false }}
        queryClient={queryClient}
        router={router}
      />
    );
    expect(screen.queryByTestId('tanstack-query')).not.toBeInTheDocument();
    expect(screen.getByTestId('tanstack-router')).toHaveTextContent('Router');

    rerender(<AdminDevtools config={{ jotai: false }} />);
    expect(container).toBeEmptyDOMElement();
    expect(connect).not.toHaveBeenCalled();
  });

  it('共享主题、独立定位两个面板，数字偏移转像素并保留 CSS 表达式', async () => {
    const store = createStore();
    const triggerOffset = { bottom: 0, left: 256, right: '1rem', top: 'calc(10px + 1rem)' };
    render(
      <AdminDevtools
        queryClient={new QueryClient()}
        store={store}
        config={{
          jotai: { position: 'top-right', timeline: false, triggerOffset },
          position: 'middle-left',
          theme: 'dark'
        }}
      />
    );

    const shell = await screen.findByRole('region', { name: 'TanStack' });
    expect(shell).toHaveAttribute('data-position', 'middle-left');
    expect(shell).toHaveAttribute('data-theme', 'dark');
    const trigger = (await screen.findByText('Jotai')).parentElement;
    expect(trigger).toHaveAttribute('data-position', 'top-right');
    expect(trigger).toHaveStyle({
      '--skyroc-jotai-devtools-trigger-bottom': '0px',
      '--skyroc-jotai-devtools-trigger-left': '256px',
      '--skyroc-jotai-devtools-trigger-right': '1rem',
      '--skyroc-jotai-devtools-trigger-top': 'calc(10px + 1rem)'
    });
    expect(panels.jotai.mock.lastCall?.[0]).toMatchObject({ position: 'top-right', theme: 'dark' });
    expect(panels.jotai.mock.lastCall?.[0].store).toBe(store);
    expect(connect).not.toHaveBeenCalled();
  });

  it.each([{ enabled: false }, { jotai: { panel: false, timeline: false }, query: false }])(
    '全局或各工具分别禁用时不挂载面板和时间线 %j',
    config => {
      const { container } = render(
        <AdminDevtools
          config={config}
          queryClient={new QueryClient()}
        />
      );

      expect(container).toBeEmptyDOMElement();
      expect(connect).not.toHaveBeenCalled();
      expect(panels.jotai).not.toHaveBeenCalled();
      expect(panels.query).not.toHaveBeenCalled();
    }
  );
});
