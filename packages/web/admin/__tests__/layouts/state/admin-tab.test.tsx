import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import AdminTab from '@shell/layouts/modules/admin-tab/AdminTab';
import { TabContextMenu } from '@shell/layouts/modules/admin-tab/components/TabContextMenu';
import { useAdminTab } from '@shell/layouts/state/tabs/use-admin-tab';
import { useAdminState } from '@shell/layouts/state/use-admin-state';
import { defaultThemeSettings } from '@shell/theme/config';

import { createLayoutContext } from './layout-fixture';

const theme = {
  ...defaultThemeSettings,
  page: { ...defaultThemeSettings.page, animate: false },
  tab: { ...defaultThemeSettings.tab, cache: false }
};

vi.mock('@shell/theme', () => ({ useSettingsTheme: () => theme }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@iconify/react', () => import('./Icon'));
vi.mock('@better-scroll/core', () => ({
  default: class {
    destroy = vi.fn();
    maxScrollX = 0;
    refresh = vi.fn();
    scrollBy = vi.fn();
    x = 0;
  }
}));

afterEach(() => {
  vi.restoreAllMocks();
});

async function renderBar(mode: Theme.ThemeSetting['tab']['mode'] = 'button') {
  theme.tab.mode = mode;
  const context = await createLayoutContext();
  const { result } = renderHook(useAdminTab, { wrapper: context.wrapper });
  render(<AdminTab />, { wrapper: context.wrapper });

  return { ...context, result };
}

async function openMenu(label: string) {
  fireEvent.contextMenu(screen.getByText(label));
  await screen.findByRole('menu');
}

describe('AdminTab', () => {
  it('切换路由时打开并翻译新标签，点击切换焦点，关闭后跳转相邻标签', async () => {
    const { navigate, visit } = await renderBar();
    expect(screen.getByText('首页')).toBeInTheDocument();
    const users = screen.getByText('用户');
    await visit('/logs');
    const logs = screen.getByText('route.logs');

    const focused = screen.getAllByRole('button')[0];
    focused.focus();
    fireEvent.click(users);
    expect(focused).not.toHaveFocus();
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/users' });

    const closeIcon = logs.closest('[datatype]')?.querySelector('svg');
    expect(closeIcon).toBeInTheDocument();
    if (!closeIcon) throw new Error('未找到关闭图标');
    fireEvent.click(closeIcon);
    expect(screen.queryByText('route.logs')).not.toBeInTheDocument();
    expect(navigate).toHaveBeenNthCalledWith(2, { to: '/users' });
  });

  it('中键仅在开启设置后关闭标签，首页和固定标签不受影响', async () => {
    const { result, visit } = await renderBar();
    await visit('/logs');
    act(() => result.current.fixTab('/users'));
    const middleClick = (label: string) =>
      fireEvent(screen.getByText(label), new MouseEvent('auxclick', { bubbles: true, button: 1 }));

    middleClick('route.logs');
    expect(screen.getByText('route.logs')).toBeInTheDocument();

    theme.tab.closeTabByMiddleClick = true;
    await visit('/detail');
    middleClick('首页');
    middleClick('用户');
    fireEvent(screen.getByText('route.logs'), new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    expect(result.current.tabs.map(item => item.id)).toEqual(['/home', '/users', '/logs', '/detail']);
    middleClick('route.logs');
    expect(screen.queryByText('route.logs')).not.toBeInTheDocument();
    theme.tab.closeTabByMiddleClick = false;
  });

  it('刷新按钮短暂隐藏内容，全屏按钮切换布局并显示退出图标', async () => {
    const { wrapper } = await renderBar('chrome');
    const { result } = renderHook(useAdminState, { wrapper });
    fireEvent.click(screen.getByLabelText('ant-design:reload-outlined'));
    expect(result.current.reloadFlag).toBe(false);
    await waitFor(() => expect(result.current.reloadFlag).toBe(true));

    fireEvent.click(screen.getByLabelText('gridicons:fullscreen'));
    expect(result.current.fullContent).toBe(true);
    fireEvent.click(screen.getByLabelText('gridicons:fullscreen-exit'));
    expect(result.current.fullContent).toBe(false);
  });

  it('首页禁用关闭当前和左侧标签，且不提供固定操作', async () => {
    await renderBar('slider');
    await openMenu('首页');

    expect(screen.getByText('dropdown.closeCurrent').closest('[role="menuitem"]')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByText('dropdown.closeLeft').closest('[role="menuitem"]')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.queryByText('dropdown.pin')).not.toBeInTheDocument();
    expect(screen.queryByText('dropdown.unpin')).not.toBeInTheDocument();
  });

  it('最右侧标签禁用关闭右侧，可通过右键固定和取消固定', async () => {
    const { result } = await renderBar();
    await openMenu('用户');
    expect(screen.getByText('dropdown.closeRight').closest('[role="menuitem"]')).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    fireEvent.click(screen.getByText('dropdown.pin'));
    expect(result.current.isTabRetain('/users')).toBe(true);
    await openMenu('用户');
    fireEvent.click(await screen.findByText('dropdown.unpin'));
    expect(result.current.isTabRetain('/users')).toBe(false);
  });

  it.each([
    ['closeCurrent', ['/home', '/users', '/detail?id=7']],
    ['closeOther', ['/home', '/logs']],
    ['closeLeft', ['/home', '/logs', '/detail?id=7']],
    ['closeRight', ['/home', '/users', '/logs']],
    ['closeAll', ['/home']]
  ] as const)('右键执行 %s 后只保留预期的标签', async (action, remaining) => {
    const { result } = await renderBar();
    act(() => {
      result.current.addTab('/logs', '/logs');
      result.current.addTab('/detail?id=7', '/detail');
    });

    await openMenu('route.logs');
    fireEvent.click(screen.getByText(`dropdown.${action}`));
    await waitFor(() => expect(result.current.tabs.map(item => item.id)).toEqual(remaining));
  });

  it('独立右键菜单默认不禁用关闭操作，空固定序号视为未固定', async () => {
    const { wrapper } = await createLayoutContext();
    const tab = { fixedIndex: null, fullPath: '/logs', id: '/logs', label: '日志', routePath: '/logs' };
    render(
      <TabContextMenu tab={tab}>
        <button type="button">日志</button>
      </TabContextMenu>,
      { wrapper }
    );

    await openMenu('日志');
    expect(screen.getByText('dropdown.pin')).toBeInTheDocument();
    expect(screen.getByText('dropdown.closeCurrent').closest('[role="menuitem"]')).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });
});
