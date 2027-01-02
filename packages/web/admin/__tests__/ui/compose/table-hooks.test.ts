import { QueryClient, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { formatSearchParams, useHookTable } from '@shell/ui/compose/table/hooks';
import type { HookTableConfig, TableColumnCheck, TableQueryHook } from '@shell/ui/compose/table/types';

interface Params {
  /** Current page number. 当前页码。 */
  current: number;
  /** Search filter that can be cleared. 可清除的搜索条件。 */
  keyword?: string;
  /** Number of records per page. 每页条数。 */
  size: number;
}

type Row = { id: number };
type Options = Partial<HookTableConfig<Params, Row[], Row, TableColumnCheck>>;

function renderTable(initialProps: Options) {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const fetchRows = vi.fn<(params: Params) => Promise<Row[]>>().mockResolvedValue([]);
  const queryHook: TableQueryHook<Params, Row[]> = (params, options) =>
    useQuery({ ...options, queryFn: () => fetchRows(params), queryKey: ['rows', params] }, client);

  const hook = renderHook(
    (props: Options) =>
      useHookTable<Params, Row[], Row, TableColumnCheck>({
        columns: () => [],
        getColumnChecks: columns => columns,
        getColumns: columns => columns,
        queryHook,
        queryOptions: { retry: false },
        transformer: data => ({ data, pageNum: 1, pageSize: 10, total: data.length }),
        ...props
      }),
    { initialProps }
  );

  return { ...hook, fetchRows };
}

describe('formatSearchParams', () => {
  it('只剔除 null 和 undefined，保留有效的假值', () => {
    expect(formatSearchParams()).toEqual({});
    expect(formatSearchParams({ active: false, id: 0, keyword: '', owner: null, tag: undefined })).toStrictEqual({
      active: false,
      id: 0,
      keyword: ''
    });
  });
});

describe('useHookTable', () => {
  it('延迟查询在提交后仍受 enabled 约束，转换请求参数时保留原始路由条件', async () => {
    const onSearchParamsChange = vi.fn();
    const options: Options = {
      apiParams: { keyword: 'old', size: 20 },
      immediate: false,
      isChangeURL: true,
      onSearchParamsChange,
      transformParams: params => ({ ...params, current: params.current - 1 })
    };
    const { fetchRows, rerender, result } = renderTable({ ...options, enabled: false });

    act(() => result.current.updateSearchParams({ current: 3, keyword: undefined }));
    expect(result.current.searchParams).toStrictEqual({ current: 3, size: 20 });
    expect(onSearchParamsChange).toHaveBeenCalledExactlyOnceWith({ current: 3, size: 20 });
    expect(fetchRows).not.toHaveBeenCalled();

    rerender({ ...options, enabled: true });
    await waitFor(() => expect(result.current.query.isSuccess).toBe(true));
    expect(fetchRows).toHaveBeenCalledExactlyOnceWith({ current: 2, size: 20 });
  });

  it('重置时恢复首次传入的默认条件，未开启 URL 同步时不触发回调', () => {
    const onSearchParamsChange = vi.fn();
    const options = { apiParams: { current: 2, keyword: 'query' }, enabled: false, onSearchParamsChange };
    const { rerender, result } = renderTable(options);

    rerender({ ...options, apiParams: { current: 4 } });
    act(() => result.current.updateSearchParams({ keyword: 'changed', size: 30 }));
    act(() => result.current.resetSearchParams());

    expect(result.current.searchParams).toEqual({ current: 2, keyword: 'query', size: 10 });
    expect(onSearchParamsChange).not.toHaveBeenCalled();
  });

  it('手动查询失败后可重试，成功前不触发完成回调', async () => {
    const onFetched = vi.fn();
    const { fetchRows, result } = renderTable({ immediate: false, onFetched });
    const failure = new Error('查询失败');

    expect(fetchRows).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ data: [], empty: true, loading: false, pageNum: 1, pageSize: 10, total: 0 });

    const pending = Promise.withResolvers<Row[]>();
    fetchRows.mockReturnValueOnce(pending.promise);
    act(() => {
      result.current.getData();
    });
    await waitFor(() => expect(result.current.loading).toBe(true));
    pending.reject(failure);
    await waitFor(() => expect(result.current.query.error).toBe(failure));
    expect(onFetched).not.toHaveBeenCalled();
    expect(fetchRows).toHaveBeenCalledTimes(1);

    fetchRows.mockResolvedValueOnce([{ id: 10 }]);
    await act(() => result.current.getData());
    await waitFor(() => expect(result.current.data).toEqual([{ id: 10, index: 1 }]));
    expect(result.current).toMatchObject({ empty: false, loading: false, total: 1 });
    expect(onFetched).toHaveBeenCalledTimes(1);
  });

  it('请求期间不显示空态，完成后将带跨页序号的数据交给最新回调', async () => {
    const pending = Promise.withResolvers<Row[]>();
    const previous = vi.fn();
    const latest = vi.fn().mockRejectedValue(new Error('回调失败'));
    const options: Options = {
      immediate: false,
      transformer: data => ({ data, pageNum: 3, pageSize: 5, total: 12 })
    };
    const { fetchRows, rerender, result } = renderTable({ ...options, onFetched: previous });
    fetchRows.mockReturnValueOnce(pending.promise);

    act(() => result.current.updateSearchParams({ current: 3, size: 5 }));
    await waitFor(() => expect(result.current.loading).toBe(true));
    expect(result.current.empty).toBe(false);
    rerender({ ...options, onFetched: latest });
    pending.resolve([{ id: 7 }, { id: 9 }]);

    await waitFor(() =>
      expect(latest).toHaveBeenCalledExactlyOnceWith({
        data: [
          { id: 7, index: 11 },
          { id: 9, index: 12 }
        ],
        pageNum: 3,
        pageSize: 5,
        total: 12
      })
    );
    expect(previous).not.toHaveBeenCalled();
    expect(result.current.query.isSuccess).toBe(true);
  });

  it('重载列时移除失效列，保留已有的显隐和固定设置，为新列使用默认值', () => {
    const first: TableColumnCheck = { checked: true, fixed: 'unFixed', key: 'id', title: '编号', visible: true };
    const old = { ...first, key: 'old', title: '旧列' };
    const fresh = { ...first, key: 'new', title: '新列' };
    const { rerender, result } = renderTable({ columns: () => [first, old], enabled: false });

    act(() => result.current.setColumnChecks([{ ...first, checked: false, fixed: 'right', visible: false }, old]));
    rerender({ columns: () => [fresh, { ...first, title: '序号' }], enabled: false });
    act(() => result.current.reloadColumns());

    expect(result.current.columnChecks).toEqual([
      { checked: false, fixed: 'right', key: 'id', title: '序号', visible: false },
      fresh
    ]);
  });
});
