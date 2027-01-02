import BScroll from '@better-scroll/core';
import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTabScroll } from '@shell/layouts/modules/admin-tab/hooks/useTabScroll';

vi.mock('@better-scroll/core', () => ({
  default: class {
    maxScrollX = -180;
    scrollBy = vi.fn();
    x = -60;
  }
}));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useTabScroll', () => {
  it.each([
    [230, -30],
    [360, -120],
    [170, 30],
    [40, 60]
  ])('标签左边距为 %i 时按容器中心定位，滚动量限制为 %i', async (left, offset) => {
    const { rerender, result, unmount } = renderHook(useTabScroll, { initialProps: '/missing' });
    const wrapper = document.createElement('div');
    const tabs = document.createElement('div');
    const active = document.createElement('div');
    active.id = '/users';
    tabs.append(document.createElement('div'), active);
    wrapper.append(tabs);
    const scroll = new BScroll(wrapper);
    const measure = vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 0, 400, 40));
    vi.spyOn(active, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 0, 60, 40));

    result.current.bsWrapper.current = wrapper;
    result.current.tabRef.current = tabs;
    result.current.bsScrollRef.current = scroll;
    fireEvent(window, new Event('resize'));
    rerender('/users');

    await vi.advanceTimersByTimeAsync(49);
    expect(scroll.scrollBy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(scroll.scrollBy).toHaveBeenCalledExactlyOnceWith(offset, 0, 300);

    unmount();
    fireEvent(window, new Event('resize'));
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('容器未挂载、目标已关闭或滚动实例已释放时不滚动', async () => {
    const { rerender, result } = renderHook(useTabScroll, { initialProps: '/users' });
    await vi.runAllTimersAsync();
    const tabs = document.createElement('div');
    const child = document.createElement('div');
    child.id = '/logs';
    tabs.append(child);

    const scroll = new BScroll(tabs);
    result.current.tabRef.current = tabs;
    result.current.bsScrollRef.current = scroll;
    rerender('/missing');
    await vi.runAllTimersAsync();

    rerender('/logs');
    await vi.advanceTimersByTimeAsync(1);
    result.current.bsScrollRef.current = null;
    await vi.runAllTimersAsync();
    expect(scroll.scrollBy).not.toHaveBeenCalled();
  });
});
