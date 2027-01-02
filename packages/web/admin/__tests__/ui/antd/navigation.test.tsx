import { RouterContextProvider, createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ButtonIcon, ButtonLink, ErrorBoundary, ExceptionBase } from '@shell/ui/antd';

function renderWithRouter(children: ReactNode, context?: { getHomeRoute?: () => string; homeRoute?: string }) {
  const history = createMemoryHistory({ initialEntries: ['/error'] });
  const router = createRouter({ context, history, routeTree: createRootRoute() });
  const { container } = render(<RouterContextProvider router={router}>{children}</RouterContextProvider>);

  return { container, history };
}

describe('ErrorBoundary', () => {
  it('生产环境隐藏异常详情，并允许用户重试', () => {
    const reset = vi.fn();
    render(
      <ErrorBoundary
        error={new Error('internal details')}
        resetErrorBoundary={reset}
      />
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.queryByText('internal details')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it('使用传入的提示、重试文案和主题色', () => {
    render(
      <ErrorBoundary
        error={null}
        errorHint="加载失败"
        resetErrorBoundary={vi.fn()}
        retryText="重新加载"
        themeColor="red"
      />
    );

    expect(screen.getByRole('heading', { name: '加载失败' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '重新加载' })).toHaveStyle({ backgroundColor: 'red' });
  });

  it.each([new Error('请求超时'), '请求超时'])('开发环境显示异常详情 %s', error => {
    render(
      <ErrorBoundary
        isDev
        error={error}
        resetErrorBoundary={vi.fn()}
      />
    );

    expect(screen.getByText('请求超时')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

describe('ExceptionBase', () => {
  it.each([
    ['403', 'no-permission', undefined],
    ['404', 'not-found', {}],
    ['500', 'service-error', { getHomeRoute: () => '' }]
  ] as const)('为 %s 展示对应图标，未解析到首页时返回根路径', async (type, icon, context) => {
    const { container, history } = renderWithRouter(<ExceptionBase type={type} />, context);

    expect(container.querySelector('use')).toHaveAttribute('href', `#icon-local-${icon}`);
    fireEvent.click(screen.getByRole('button', { name: 'Back to Home' }));
    await waitFor(() => expect(history.location.pathname).toBe('/'));
  });

  it.each([
    { expected: '/custom', homePath: '/custom', homeRoute: '/dashboard' },
    { expected: '/dashboard', homePath: undefined, homeRoute: '/dashboard' },
    { expected: '/dynamic', homePath: undefined, homeRoute: '' }
  ])('按显式路径、静态首页、动态首页的优先级返回 $expected', async ({ expected, homePath, homeRoute }) => {
    const getHomeRoute = vi.fn(() => '/dynamic');
    const { history } = renderWithRouter(
      <ExceptionBase
        buttonText="返回首页"
        homePath={homePath}
        type="404"
      />,
      { getHomeRoute, homeRoute }
    );

    fireEvent.click(screen.getByRole('button', { name: '返回首页' }));
    await waitFor(() => expect(history.location.pathname).toBe(expected));
    expect(getHomeRoute).toHaveBeenCalledTimes(expected === '/dynamic' ? 1 : 0);
  });
});

describe('路由按钮', () => {
  it('ButtonLink 保留按钮类型、目标链接和锚点引用', async () => {
    const ref = createRef<HTMLAnchorElement>();
    const { history } = renderWithRouter(
      <ButtonLink
        btnType="primary"
        ref={ref}
        to="/profile"
      >
        个人资料
      </ButtonLink>
    );

    const link = screen.getByRole('link', { name: '个人资料' });
    expect(link).toHaveAttribute('href', '/profile');
    expect(link).toHaveClass('ant-btn-primary');
    expect(ref.current).toBe(link);
    fireEvent.click(link);
    await waitFor(() => expect(history.location.pathname).toBe('/profile'));
  });

  it('ButtonIcon 指定 to 时渲染可导航的文本链接', () => {
    renderWithRouter(<ButtonIcon to="/settings">系统设置</ButtonIcon>);

    const link = screen.getByRole('link', { name: '系统设置' });
    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveClass('ant-btn-text');
  });
});
