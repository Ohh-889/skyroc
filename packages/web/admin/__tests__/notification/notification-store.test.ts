import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationStore } from '@shell/notification/notification-store';
import type { AddNotificationInput } from '@shell/notification/types';

function input(overrides: Partial<AddNotificationInput> = {}): AddNotificationInput {
  return { content: '正文', title: '标题', type: 'info', ...overrides };
}

// ==================== 去重 / Deduplication ====================

describe('NotificationStore: 去重', () => {
  it('同一个 id 推两次只留一条', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'msg-1' }));
    store.add(input({ content: '重复投递', id: 'msg-1' }));

    expect(store.getSnapshot().notifications).toHaveLength(1);
  });

  it('重复投递保留先到的那条内容', () => {
    const store = new NotificationStore();

    store.add(input({ content: '先到', id: 'msg-1' }));
    store.add(input({ content: '后到', id: 'msg-1' }));

    expect(store.getSnapshot().notifications[0].content).toBe('先到');
  });

  it('重复投递不再通知订阅方，界面不会闪一下', () => {
    const store = new NotificationStore();
    const listener = vi.fn();

    store.add(input({ id: 'msg-1' }));
    store.subscribe(listener);
    store.add(input({ id: 'msg-1' }));

    expect(listener).not.toHaveBeenCalled();
  });

  it('没带 id 的两条不会被当成重复', () => {
    const store = new NotificationStore();

    store.add(input());
    store.add(input());

    expect(store.getSnapshot().notifications).toHaveLength(2);
  });

  it('add 返回实际使用的 id', () => {
    const store = new NotificationStore();

    expect(store.add(input({ id: 'msg-1' }))).toBe('msg-1');
    expect(store.add(input())).toEqual(expect.any(String));
  });
});

// ==================== 排序 / Sorting ====================

describe('NotificationStore: 排序', () => {
  it('优先级高的排在前面', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a', priority: 'low' }));
    store.add(input({ id: 'b', priority: 'urgent' }));
    store.add(input({ id: 'c', priority: 'normal' }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['b', 'c', 'a']);
  });

  it('没标优先级的按 normal 算', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a', priority: 'low' }));
    store.add(input({ id: 'b' }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['b', 'a']);
  });

  it('同优先级按时间倒序', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'old', timestamp: 100 }));
    store.add(input({ id: 'new', timestamp: 200 }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['new', 'old']);
  });

  it('时间戳撞在一起时后进的排前面', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'first', timestamp: 100 }));
    store.add(input({ id: 'second', timestamp: 100 }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['second', 'first']);
  });

  it('标记已读不会改变顺序', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a', timestamp: 200 }));
    store.add(input({ id: 'b', timestamp: 100 }));
    store.markAsRead('a');

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['a', 'b']);
  });
});

// ==================== 已读与移除 / Read status and removal ====================

describe('NotificationStore: 已读与移除', () => {
  it('新增的通知默认未读', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a' }));

    expect(store.getSnapshot().unreadCount).toBe(1);
  });

  it('标记已读后未读数减少', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a' }));
    store.markAsRead('a');

    expect(store.getSnapshot().unreadCount).toBe(0);
    expect(store.getSnapshot().notifications[0].read).toBe(true);
  });

  it('重复标记已读不再通知订阅方', () => {
    const store = new NotificationStore();
    const listener = vi.fn();

    store.add(input({ id: 'a' }));
    store.markAsRead('a');
    store.subscribe(listener);
    store.markAsRead('a');

    expect(listener).not.toHaveBeenCalled();
  });

  it('全部标记已读只通知一次', () => {
    const store = new NotificationStore();
    const listener = vi.fn();

    store.add(input({ id: 'a' }));
    store.add(input({ id: 'b' }));
    store.subscribe(listener);
    store.markAllAsRead();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().unreadCount).toBe(0);
  });

  it('清除已读只留下未读', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a' }));
    store.add(input({ id: 'b' }));
    store.markAsRead('a');
    store.clearRead();

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['b']);
  });

  it('移除之后同一个 id 可以重新入队', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a' }));
    store.remove('a');
    store.add(input({ content: '再来一条', id: 'a' }));

    expect(store.getSnapshot().notifications).toHaveLength(1);
    expect(store.getSnapshot().notifications[0].content).toBe('再来一条');
  });
});

// ==================== 快照 / Snapshots ====================

describe('NotificationStore: 快照', () => {
  it('没有写操作时快照引用不变', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a' }));

    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it('写操作后拿到的是新快照', () => {
    const store = new NotificationStore();

    const before = store.getSnapshot();
    store.add(input({ id: 'a' }));

    expect(store.getSnapshot()).not.toBe(before);
  });

  it('取消订阅后不再收到通知', () => {
    const store = new NotificationStore();
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.add(input({ id: 'a' }));

    expect(listener).not.toHaveBeenCalled();
  });
});

// ==================== 配置 / Settings ====================

describe('NotificationStore: 配置', () => {
  it('构造时传入的配置会与默认配置合并', () => {
    const store = new NotificationStore({ defaultConfig: { soundEnabled: false } });

    expect(store.getSnapshot().config.soundEnabled).toBe(false);
    expect(store.getSnapshot().config.browserNotificationEnabled).toBe(true);
  });

  it('超出上限时丢掉排最后的那条', () => {
    const store = new NotificationStore({ defaultConfig: { maxNotifications: 2 } });

    store.add(input({ id: 'a', priority: 'urgent' }));
    store.add(input({ id: 'b', priority: 'high' }));
    store.add(input({ id: 'c', priority: 'low' }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['a', 'b']);
  });

  it('调小上限后立刻裁到新上限', () => {
    const store = new NotificationStore();

    store.add(input({ id: 'a', priority: 'urgent' }));
    store.add(input({ id: 'b', priority: 'low' }));
    store.updateConfig({ maxNotifications: 1 });

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['a']);
  });

  it('改配置会通知订阅方', () => {
    const store = new NotificationStore();
    const listener = vi.fn();

    store.subscribe(listener);
    store.updateConfig({ doNotDisturb: true });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().config.doNotDisturb).toBe(true);
  });
});

// ==================== 提示音 / Sound ====================

describe('NotificationStore: 提示音', () => {
  const play = vi.fn(() => Promise.resolve());

  beforeEach(() => {
    play.mockClear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 1, 12, 0));
    vi.stubGlobal(
      'Audio',
      class {
        currentTime = 0;
        play = play;
      }
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('新通知会播放提示音', () => {
    const store = new NotificationStore({ soundUrl: 'sound.wav' });

    store.add(input());

    expect(play).toHaveBeenCalledTimes(1);
  });

  it('免打扰没设时段时全天静音，通知照样进列表', () => {
    const store = new NotificationStore({ defaultConfig: { doNotDisturb: true }, soundUrl: 'sound.wav' });

    store.add(input());

    expect(play).not.toHaveBeenCalled();
    expect(store.getSnapshot().unreadCount).toBe(1);
  });

  it('设了时段时只在时段内静音', () => {
    const store = new NotificationStore({
      defaultConfig: { doNotDisturb: true, doNotDisturbTime: { end: '08:00', start: '22:00' } },
      soundUrl: 'sound.wav'
    });

    store.add(input());
    expect(play).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date(2027, 0, 1, 23, 0));
    store.add(input());
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('一入队就被裁掉的通知不响也不弹', () => {
    const browserNotification = vi.fn();
    vi.stubGlobal(
      'Notification',
      class {
        static permission = 'granted';
        addEventListener = vi.fn();

        constructor(title: string) {
          browserNotification(title);
        }
      }
    );

    const store = new NotificationStore({ defaultConfig: { maxNotifications: 1 }, soundUrl: 'sound.wav' });

    store.syncPermission();
    store.add(input({ id: 'a', priority: 'urgent' }));
    store.add(input({ id: 'b', priority: 'low' }));

    expect(store.getSnapshot().notifications.map(item => item.id)).toEqual(['a']);
    expect(play).toHaveBeenCalledTimes(1);
    expect(browserNotification).toHaveBeenCalledTimes(1);
  });
});

// ==================== 打开通知 / Opening ====================

describe('NotificationStore: 打开通知', () => {
  it('带 link 的标记已读并交给 onNavigate', () => {
    const onNavigate = vi.fn();
    const store = new NotificationStore({ onNavigate });

    store.add(input({ id: 'a', link: '/home' }));
    store.open('a');

    expect(store.getSnapshot().unreadCount).toBe(0);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('/home', expect.objectContaining({ id: 'a' }));
  });

  it('已读的通知再点仍然会跳转', () => {
    const onNavigate = vi.fn();
    const store = new NotificationStore({ onNavigate });

    store.add(input({ id: 'a', link: '/home', read: true }));
    store.open('a');

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('没有 link 的只标记已读', () => {
    const onNavigate = vi.fn();
    const store = new NotificationStore({ onNavigate });

    store.add(input({ id: 'a' }));
    store.open('a');

    expect(store.getSnapshot().unreadCount).toBe(0);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('markAsRead 只标记已读，不跳转', () => {
    const onNavigate = vi.fn();
    const store = new NotificationStore({ onNavigate });

    store.add(input({ id: 'a', link: '/home' }));
    store.markAsRead('a');

    expect(onNavigate).not.toHaveBeenCalled();
  });

  describe('点击浏览器通知', () => {
    let click: () => void;

    beforeEach(() => {
      vi.stubGlobal('focus', vi.fn());
      vi.stubGlobal(
        'Notification',
        class {
          static permission = 'granted';
          addEventListener = vi.fn((_type: string, listener: () => void) => {
            click = listener;
          });
          close = vi.fn();
        }
      );
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('标记已读并跳转', () => {
      const onNavigate = vi.fn();
      const store = new NotificationStore({ onNavigate });

      store.syncPermission();
      store.add(input({ id: 'a', link: '/home' }));
      click();

      expect(store.getSnapshot().unreadCount).toBe(0);
      expect(onNavigate).toHaveBeenCalledWith('/home', expect.objectContaining({ id: 'a' }));
    });

    it('通知已从面板删除时仍然会跳转', () => {
      const onNavigate = vi.fn();
      const store = new NotificationStore({ onNavigate });

      store.syncPermission();
      store.add(input({ id: 'a', link: '/home' }));
      store.remove('a');
      click();

      expect(onNavigate).toHaveBeenCalledTimes(1);
    });
  });
});

describe('NotificationStore: 浏览器权限和提醒', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('无浏览器环境时保留队列，申请权限返回失败并通知宿主', async () => {
    const onBrowserNotificationUnsupported = vi.fn();
    const store = new NotificationStore({ onBrowserNotificationUnsupported });
    vi.stubGlobal('window', undefined);
    store.syncPermission();
    await expect(store.requestPermission()).resolves.toBe(false);
    expect(onBrowserNotificationUnsupported).toHaveBeenCalledOnce();
    expect(store.getSnapshot().permission).toBe('default');
  });

  it('同步权限不会发起请求或重复发布快照，主动申请时同步用户的选择', async () => {
    const requestPermission = vi.fn().mockResolvedValueOnce('denied').mockResolvedValueOnce('granted');
    vi.stubGlobal('Notification', { permission: 'default', requestPermission });
    const store = new NotificationStore();
    const listener = vi.fn();
    store.subscribe(listener);
    store.syncPermission();
    expect(requestPermission).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();

    await expect(store.requestPermission()).resolves.toBe(false);
    expect(store.getSnapshot().permission).toBe('denied');
    await expect(store.requestPermission()).resolves.toBe(true);
    expect(store.getSnapshot().permission).toBe('granted');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('申请权限失败时透传错误，保留原有权限', async () => {
    const error = new Error('权限不可用');
    vi.stubGlobal('Notification', { permission: 'denied', requestPermission: vi.fn().mockRejectedValue(error) });
    const onRequestPermissionError = vi.fn();
    const store = new NotificationStore({ onRequestPermissionError });
    store.syncPermission();
    await expect(store.requestPermission()).resolves.toBe(false);
    expect(onRequestPermissionError).toHaveBeenCalledExactlyOnceWith(error);
    expect(store.getSnapshot().permission).toBe('denied');
  });

  it('静音同时禁止两种提醒，单独关闭浏览器提醒不影响提示音', () => {
    const play = vi.fn().mockResolvedValue(undefined);
    const show = vi.fn();
    vi.stubGlobal(
      'Audio',
      class {
        play = play;
      }
    );
    vi.stubGlobal(
      'Notification',
      class {
        static permission = 'granted';
        constructor(title: string) {
          show(title);
        }
        addEventListener = vi.fn();
      }
    );
    const store = new NotificationStore({ soundUrl: 'ring.wav' });
    store.syncPermission();
    store.add(input({ silent: true }));
    store.add(input({ showBrowserNotification: false }));
    store.updateConfig({ browserNotificationEnabled: false });
    store.add(input());
    store.updateConfig({ browserNotificationEnabled: true, soundEnabled: false });
    store.add(input({ title: '只弹窗' }));
    expect(show).toHaveBeenCalledExactlyOnceWith('只弹窗');
    expect(play).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot().unreadCount).toBe(4);
  });

  it('浏览器通知构造失败或授权后 API 消失时仍保留未读消息', () => {
    const error = new Error('无法显示');
    vi.stubGlobal(
      'Notification',
      class {
        static permission = 'granted';
        constructor() {
          throw error;
        }
      }
    );
    const onBrowserNotificationError = vi.fn();
    const store = new NotificationStore({ onBrowserNotificationError });
    store.syncPermission();
    store.addInfo('网络', '断开');
    vi.stubGlobal('window', {});
    store.addWarning('网络', '重试');
    expect(onBrowserNotificationError).toHaveBeenCalledExactlyOnceWith(error);
    expect(store.getSnapshot().unreadCount).toBe(2);
  });

  it('同日免打扰时段包含起止分钟，时段外恢复提醒', () => {
    vi.useFakeTimers();
    const play = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'Audio',
      class {
        play = play;
      }
    );
    const store = new NotificationStore({
      defaultConfig: { doNotDisturb: true, doNotDisturbTime: { end: '10:00', start: '09:00' } },
      soundUrl: 'ring.wav'
    });
    for (const [hour, minute] of [
      [8, 59],
      [9, 0],
      [10, 0],
      [10, 1]
    ]) {
      vi.setSystemTime(new Date(2027, 0, 1, hour, minute));
      store.add(input());
    }
    expect(play).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot().unreadCount).toBe(4);
  });

  it('复用相同音源，更换音源后仍会向最新回调报告同步和异步播放失败', async () => {
    const first = new Error('同步失败');
    const second = new Error('异步失败');
    const play = vi
      .fn()
      .mockImplementationOnce(() => {
        throw first;
      })
      .mockRejectedValueOnce(second)
      .mockResolvedValue(undefined);
    const load = vi.fn();
    vi.stubGlobal(
      'Audio',
      class {
        constructor(url: string) {
          load(url);
        }
        play = play;
      }
    );
    const onPlaySoundError = vi.fn();
    const store = new NotificationStore({ onPlaySoundError, soundUrl: 'first.wav' });
    store.add(input());
    store.add(input());
    await Promise.resolve();
    expect(onPlaySoundError.mock.calls).toEqual([[first], [second]]);
    store.setOptions({ soundUrl: 'second.wav' });
    store.add(input());
    expect(load.mock.calls).toEqual([['first.wav'], ['second.wav']]);
  });

  it('缺省导航写入地址，打开已移除的通知不再跳转', () => {
    const location = { href: '/' };
    vi.stubGlobal('window', { location });
    const store = new NotificationStore();
    const id = store.addMessage('查看', '详情', { link: '/details' });
    store.open(id);
    expect(location.href).toBe('/details');
    store.clearAll();
    location.href = '/';
    store.open(id);
    expect(location.href).toBe('/');
  });

  it('销毁时不会向已卸载的订阅者发布清空事件', () => {
    const store = new NotificationStore();
    store.addInfo('系统', '提示');
    const listener = vi.fn();
    store.subscribe(listener);
    store.destroy();
    store.updateConfig({ soundEnabled: false });
    expect(store.getSnapshot().notifications).toEqual([]);
    expect(listener).not.toHaveBeenCalled();
  });
});
