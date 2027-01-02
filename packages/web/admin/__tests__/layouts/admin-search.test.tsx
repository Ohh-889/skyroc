import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AdminSearch from '@shell/layouts/modules/admin-search/AdminSearch';
import SearchModal from '@shell/layouts/modules/admin-search/components/SearchModal';

const state = { empty: false, isMobile: false, visible: true };
const routerPushByKey = vi.fn();
const menus = [
  {
    key: '/manage',
    label: '管理',
    title: '管理',
    children: [
      { key: '/user', label: '用户', title: 'User' },
      { key: '/role', label: '角色', i18nKey: 'user.roles' }
    ]
  },
  { key: 'divider', label: '分隔线', title: 'user', type: 'divider' }
];

vi.mock('@shell/layouts/state/menus/use-admin-menus', () => ({
  useAdminMenus: () => ({ menus: state.empty ? [] : menus, routerPushByKey })
}));
vi.mock('@shell/layouts/state/use-admin-state', () => ({ useAdminState: () => state }));
vi.mock('@shell/theme', () => ({ useSettingsTheme: () => ({ header: { globalSearch: { visible: state.visible } } }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@iconify/react', () => ({ Icon: 'span' }));

beforeEach(() => {
  state.empty = false;
  state.isMobile = false;
  state.visible = true;
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

function renderSearch() {
  vi.useFakeTimers();
  const onClose = vi.fn();
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <SearchModal
        show
        onClose={onClose}
      />
    </ConfigProvider>
  );
  return { input: screen.getByRole('textbox'), onClose };
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function press(key: 'ArrowDown' | 'ArrowUp' | 'Enter' | 'Escape') {
  const keyCodes = { ArrowDown: 40, ArrowUp: 38, Enter: 13, Escape: 27 };
  fireEvent.keyDown(screen.getByRole('textbox'), { key, keyCode: keyCodes[key] });
}

describe('全局搜索', () => {
  it('关闭全局搜索时隐藏入口', () => {
    state.visible = false;
    render(<AdminSearch />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('点击入口后加载弹窗和桌面快捷键提示', async () => {
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <AdminSearch />
      </ConfigProvider>
    );
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByPlaceholderText('common.keywordSearch')).toBeVisible());
    expect(screen.getByText('common.switch')).toBeInTheDocument();
    expect(screen.queryByText('common.cancel')).not.toBeInTheDocument();
  });

  it('菜单尚未加载时可以输入，回车不会触发跳转', () => {
    state.empty = true;
    const { input, onClose } = renderSearch();
    fireEvent.input(input, { target: { value: 'user' } });
    advance(300);
    press('Enter');
    advance(200);
    expect(screen.queryByText('用户')).toBeNull();
    expect(routerPushByKey).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('合并快速输入，递归匹配原始标题和翻译，忽略分隔符、大小写与首尾空格', () => {
    const { input } = renderSearch();
    fireEvent.input(input, { target: { value: '管理' } });
    advance(200);
    fireEvent.input(input, { target: { value: '  USER  ' } });
    advance(299);
    expect(screen.queryByText('用户')).toBeNull();
    advance(1);
    expect(screen.getByText('用户')).toBeInTheDocument();
    expect(screen.getByText('角色')).toBeInTheDocument();
    expect(screen.queryByText('管理')).toBeNull();
    expect(screen.queryByText('分隔线')).toBeNull();

    fireEvent.input(input, { target: { value: '   ' } });
    advance(300);
    expect(screen.queryByText('用户')).toBeNull();
    press('ArrowDown');
    press('Enter');
    expect(routerPushByKey).not.toHaveBeenCalled();
  });

  it('上下键首尾循环，回车只打开选中项，延迟关闭后清空结果', () => {
    const { input, onClose } = renderSearch();
    fireEvent.input(input, { target: { value: 'user' } });
    advance(300);
    expect(screen.getByText('用户').parentElement).toHaveClass('bg-primary');
    press('ArrowUp');
    expect(screen.getByText('角色').parentElement).toHaveClass('bg-primary');
    press('ArrowDown');
    press('Enter');
    expect(routerPushByKey).toHaveBeenCalledExactlyOnceWith('/user');
    expect(onClose).not.toHaveBeenCalled();
    advance(200);
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByText('用户')).toBeNull();
  });

  it('鼠标悬停后点击打开对应菜单', () => {
    const { input } = renderSearch();
    fireEvent.input(input, { target: { value: 'user' } });
    advance(300);
    const role = screen.getByText('角色');
    fireEvent.mouseEnter(role);
    fireEvent.click(role);
    expect(routerPushByKey).toHaveBeenCalledExactlyOnceWith('/role');
    advance(200);
  });

  it('按 Escape 关闭面板，不跳转到首个匹配项', () => {
    const { input, onClose } = renderSearch();
    fireEvent.input(input, { target: { value: '管理' } });
    advance(300);
    press('Escape');
    advance(200);
    expect(onClose).toHaveBeenCalledOnce();
    expect(routerPushByKey).not.toHaveBeenCalled();
  });

  it('搜索面板隐藏时不会拦截其他区域的 Escape', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <SearchModal
        show={false}
        onClose={onClose}
      />
    );
    fireEvent.keyDown(document.body, { key: 'Escape', keyCode: 27 });
    advance(200);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('移动端显示取消按钮，取消不执行导航', () => {
    state.isMobile = true;
    const { onClose } = renderSearch();
    expect(screen.queryByText('common.switch')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    advance(200);
    expect(onClose).toHaveBeenCalledOnce();
    expect(routerPushByKey).not.toHaveBeenCalled();
  });
});
