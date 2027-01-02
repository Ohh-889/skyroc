import { renderHook } from '@testing-library/react';
import { useSize } from 'ahooks';
import { describe, expect, it, vi } from 'vitest';

import { getTableScrollX, useTableScroll } from '@shell/ui/compose/table/use-table-scroll';

vi.mock('ahooks', () => ({ useSize: vi.fn() }));

describe('getTableScrollX', () => {
  it('优先累加指定宽度，再使用列最小宽度与默认宽度', () => {
    const columns = [{ minWidth: 200, width: '80' }, { minWidth: 60 }, { width: 0 }, {}];

    expect(getTableScrollX(columns)).toBe(260);
    expect(getTableScrollX(columns, 90)).toBe(230);
    expect(getTableScrollX([])).toBe(0);
  });
});

describe('useTableScroll', () => {
  it('容器有高度时预留表头与分页空间，隐藏后移除纵向滚动限制', () => {
    const { rerender, result } = renderHook((width?: number) => useTableScroll(width));

    expect(result.current.scrollConfig).toEqual({ x: 702, y: undefined });
    expect(useSize).toHaveBeenCalledWith(result.current.tableWrapperRef);

    vi.mocked(useSize).mockReturnValueOnce({ height: 600, width: 800 });
    rerender(960);
    expect(result.current.scrollConfig).toEqual({ x: 960, y: 440 });

    vi.mocked(useSize).mockReturnValueOnce({ height: 0, width: 800 });
    rerender(960);
    expect(result.current.scrollConfig).toEqual({ x: 960, y: undefined });
  });
});
