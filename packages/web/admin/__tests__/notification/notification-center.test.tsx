import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { describe, expect, it, vi } from 'vitest';

import {
  NotificationButton,
  NotificationProvider,
  NotificationStore,
  useNotification,
  useNotificationContext
} from '@shell/notification';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@iconify/react', () => ({ Icon: 'span' }));

describe('通知订阅', () => {
  it('没有 Provider 时说明如何接入共享通知', () => {
    expect(() => renderHook(useNotificationContext)).toThrow(
      'useNotificationContext must be used within NotificationProvider'
    );
  });

  it('独立实例隔离通知，重新渲染时保留队列和动作引用', () => {
    const { result } = renderHook(() => useNotification());
    const other = renderHook(() => useNotification({ defaultConfig: { maxNotifications: 1 } }));
    const {
      addErrorNotification,
      addInfoNotification,
      addMessageNotification,
      addSuccessNotification,
      addWarningNotification
    } = result.current;
    act(() => {
      addInfoNotification('消息', '正文');
      addWarningNotification('警告', '正文');
      addErrorNotification('错误', '正文');
      addSuccessNotification('成功', '正文');
      addMessageNotification('私信', '正文');
    });
    expect(result.current.notifications.map(item => item.type)).toEqual([
      'message',
      'success',
      'error',
      'warning',
      'info'
    ]);
    expect(result.current.addInfoNotification).toBe(addInfoNotification);
    expect(other.result.current.unreadCount).toBe(0);
    expect(other.result.current.config.maxNotifications).toBe(1);

    act(() => result.current.clearAllNotifications());
    expect(result.current.notifications).toEqual([]);
  });

  it('切换外部 store 后只读取新队列，并使用最新的导航回调', () => {
    const original = new NotificationStore();
    const next = new NotificationStore();
    const onNavigate = vi.fn();
    const { rerender, result } = renderHook((store: NotificationStore) => useNotification({ store, onNavigate }), {
      initialProps: original
    });
    act(() => {
      original.addInfo('已连接', '正文');
    });
    expect(result.current.unreadCount).toBe(1);

    rerender(next);
    act(() => {
      original.addInfo('失效消息', '正文');
    });
    expect(result.current.notifications).toEqual([]);
    act(() => {
      next.addMessage('新消息', '正文', { id: 'next', link: '/next' });
    });
    act(() => result.current.openNotification('next'));
    expect(result.current.unreadCount).toBe(0);
    expect(onNavigate).toHaveBeenCalledWith('/next', expect.objectContaining({ id: 'next' }));
  });
});

describe('通知中心', () => {
  it('外部推送更新铃铛，点击无链接通知保留面板，全部已读后禁用操作', async () => {
    const store = new NotificationStore();
    render(
      <NotificationProvider store={store}>
        <NotificationButton className="bell" />
      </NotificationProvider>
    );
    const bell = screen.getByRole('button');
    fireEvent.click(bell);
    expect(await screen.findByText('notification.empty')).toBeInTheDocument();
    expect(screen.queryByText('notification.viewAll')).not.toBeInTheDocument();
    act(() => {
      store.addInfo('同步完成', '全部已更新');
      store.addSuccess('导出完成', '报表已就绪');
    });
    expect(bell).toHaveClass('bell', 'admin-notification-button-unread');
    expect(screen.getByText(/报表已就绪/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('导出完成'));
    expect(store.getSnapshot().unreadCount).toBe(1);
    const markAll = screen.getByRole('button', { name: 'notification.markAllRead' });
    fireEvent.click(markAll);
    expect(markAll).toBeDisabled();
    expect(store.getSnapshot().unreadCount).toBe(0);
    expect(bell).not.toHaveClass('admin-notification-button-unread');
  });

  it('点击带链接的通知先标记已读并收起面板，再次打开后支持查看全部', async () => {
    const store = new NotificationStore();
    store.addWarning('待审批', '打开详情', { link: '/approval' });
    const onNavigate = vi.fn();
    const onViewAll = vi.fn();
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <NotificationProvider
          store={store}
          onNavigate={onNavigate}
        >
          <NotificationButton onViewAll={onViewAll} />
        </NotificationProvider>
      </ConfigProvider>
    );
    const bell = screen.getByRole('button');
    fireEvent.click(bell);
    fireEvent.click(await screen.findByText('待审批'));
    expect(store.getSnapshot().unreadCount).toBe(0);
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith('/approval', expect.objectContaining({ title: '待审批' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'notification.viewAll' })).toBeNull());
    fireEvent.click(bell);
    fireEvent.click(await screen.findByRole('button', { name: 'notification.viewAll' }));
    expect(onViewAll).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'notification.viewAll' })).toBeNull());
  });

  it('未读数超过 99 时只截断角标，不丢弃外部队列中的消息', () => {
    const store = new NotificationStore({ defaultConfig: { maxNotifications: 100 } });
    for (let i = 0; i < 100; i += 1) store.addInfo(String(i), '正文');
    render(
      <NotificationProvider store={store}>
        <NotificationButton />
      </NotificationProvider>
    );
    expect(screen.getByText('99+')).toBeInTheDocument();
    expect(store.getSnapshot().unreadCount).toBe(100);
  });
});
