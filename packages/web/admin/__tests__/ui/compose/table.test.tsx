import { QueryClient, QueryClientProvider, keepPreviousData, useQuery } from '@tanstack/react-query';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { Form } from 'antd';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type {
  PaginatingQueryRecord,
  TableColumn,
  TableConfig,
  TableDataWithIndex,
  TableOnChange,
  TableQueryHookOptions,
  TableSearchProps
} from '@shell/ui/compose/table/types';
import {
  defaultTableTransformer,
  getAntdColumnChecks,
  getAntdColumns,
  useTable
} from '@shell/ui/compose/table/use-table';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: { total?: number }) => {
      if (key === 'datatable.itemCount') {
        return `Total ${params?.total ?? 0} items`;
      }

      return key;
    }
  })
}));

interface HookWrapperProps {
  /** Subtree containing the hook under test. 被测 Hook 子树。 */
  children: ReactNode;
}

interface UserRecord {
  /** User ID. 用户 ID。 */
  id: number;
  /** User name. 用户名称。 */
  name: string;
  /** User status. 用户状态。 */
  status: string;
}

interface UserSearchParams {
  /** Current page number. 当前页码。 */
  current: number;
  /** Search keyword. 关键字。 */
  keyword?: string;
  /** Number of records per page. 每页条数。 */
  size: number;
}

type UserTableColumn = TableColumn<TableDataWithIndex<UserRecord>>;
type UserTableConfig = TableConfig<UserSearchParams, PaginatingQueryRecord<UserRecord>>;

describe('表格数据转换', () => {
  it('缺少响应或分页字段时补齐默认值，并保留已有数据', () => {
    expect(defaultTableTransformer()).toEqual({ data: [], pageNum: 1, pageSize: 10, total: 0 });
    expect(defaultTableTransformer({ records: [{ id: 1 }], total: 1 })).toEqual({
      data: [{ id: 1 }],
      pageNum: 1,
      pageSize: 10,
      total: 1
    });
  });

  it('优先使用显式 key，缺省时从字段路径推导，并规范固定方向与设置面板可见性', () => {
    const columns: UserTableColumn[] = [
      { dataIndex: 'name', fixed: true, key: 0, title: '姓名' },
      { dataIndex: ['profile', 'email'], fixed: 'left' },
      { dataIndex: 'status', fixed: 'right', title: null },
      { fixed: false, key: 'actions', title: '操作' },
      { dataIndex: undefined, title: '装饰列' }
    ];

    expect(getAntdColumnChecks(columns, column => column.key !== 'actions')).toEqual([
      { checked: true, fixed: 'left', key: '0', title: '姓名', visible: true },
      { checked: true, fixed: 'left', key: 'profile.email', title: 'profile.email', visible: true },
      { checked: true, fixed: 'right', key: 'status', title: 'status', visible: true },
      { checked: true, fixed: 'unFixed', key: 'actions', title: '操作', visible: false }
    ]);
  });

  it('保留无标识列，忽略已移除列的设置，取消固定不修改原始列', () => {
    const columns: UserTableColumn[] = [{ dataIndex: 'name', fixed: 'left' }, { title: '序号' }];
    const checks = getAntdColumnChecks(columns);

    expect(checks).toHaveLength(1);
    expect(
      getAntdColumns(columns, [
        { ...checks[0], key: 'removed' },
        { ...checks[0], fixed: 'unFixed' }
      ])
    ).toEqual([{ title: '序号' }, { dataIndex: 'name', fixed: undefined }]);
    expect(columns[0].fixed).toBe('left');
  });
});

describe('table hooks', () => {
  it('fetches paginated data through TanStack Query and updates submitted params', async () => {
    const apiFn = vi.fn(createUserPage);
    const result = renderUserTable({ apiParams: { current: 1, size: 10 }, queryHook: createUserQueryHook(apiFn) });

    await waitFor(() => {
      expect(result.current.data[0]?.name).toBe('user-1');
    });

    expect(result.current.data[0]?.index).toBe(1);
    expect(apiFn).toHaveBeenLastCalledWith({ current: 1, size: 10 });

    act(() => {
      result.current.updateSearchParams({ current: 2, size: 20 });
    });

    await waitFor(() => {
      expect(result.current.data[0]?.name).toBe('user-2');
    });

    expect(result.current.data[0]?.index).toBe(21);
    expect(apiFn).toHaveBeenLastCalledWith({ current: 2, size: 20 });
  });

  it('开启 keepPreviousData 时翻页保留旧行，较晚返回的上一页不会覆盖当前结果', async () => {
    const pageTwo = Promise.withResolvers<PaginatingQueryRecord<UserRecord>>();
    const apiFn = vi.fn(createUserPage);
    const result = renderUserTable({
      queryHook: createUserQueryHook(apiFn),
      queryOptions: { placeholderData: keepPreviousData }
    });
    await waitFor(() => expect(result.current.data[0]?.name).toBe('user-1'));

    apiFn.mockReturnValueOnce(pageTwo.promise);
    act(() => result.current.updateSearchParams({ current: 2 }));
    expect(result.current.tableProps).toMatchObject({ dataSource: [{ index: 1, name: 'user-1' }], loading: true });
    expect(result.current.empty).toBe(false);

    act(() => result.current.updateSearchParams({ current: 3 }));
    await waitFor(() => expect(result.current.pageNum).toBe(3));
    await act(async () => {
      pageTwo.resolve(createUserPage({ current: 2, size: 10 }));
      await pageTwo.promise;
    });
    expect(result.current.tableProps).toMatchObject({ dataSource: [{ index: 21, name: 'user-3' }], loading: false });
  });

  it('关闭自动查询后仍支持手动刷新，刷新失败时保留上次成功的数据', async () => {
    const apiFn = vi.fn(createUserPage);
    const result = renderUserTable({ enabled: false, queryHook: createUserQueryHook(apiFn) });
    expect(apiFn).not.toHaveBeenCalled();

    await act(() => result.current.getData());
    await waitFor(() => expect(result.current.data[0]?.name).toBe('user-1'));

    const error = new Error('刷新失败');
    apiFn.mockRejectedValueOnce(error);
    await act(() => result.current.getData());
    await waitFor(() => expect(result.current.query.error).toBe(error));
    expect(result.current).toMatchObject({
      data: [{ index: 1, name: 'user-1' }],
      empty: false,
      loading: false,
      total: 40
    });
  });

  it('keeps user column order and settings when columns are reloaded', () => {
    let columns = createUserColumns();
    const result = renderUserTable({ columns: () => columns, immediate: false });

    act(() => {
      result.current.setColumnChecks([
        { checked: true, fixed: 'left', key: 'status', title: 'Status', visible: true },
        { checked: false, fixed: 'unFixed', key: 'name', title: 'Name', visible: true }
      ]);
    });

    columns = [
      { dataIndex: 'name', key: 'name', title: 'Full name' },
      { dataIndex: 'status', key: 'status', title: 'State' },
      { dataIndex: 'role', key: 'role', title: 'Role' }
    ];

    act(() => {
      result.current.reloadColumns();
    });

    expect(result.current.columnChecks).toEqual([
      { checked: true, fixed: 'left', key: 'status', title: 'State', visible: true },
      { checked: false, fixed: 'unFixed', key: 'name', title: 'Full name', visible: true },
      { checked: true, fixed: 'unFixed', key: 'role', title: 'Role', visible: true }
    ]);
  });

  it('applies checked order and fixed state to Ant Design columns', () => {
    const columns = createUserColumns();
    const result = getAntdColumns(columns, [
      { checked: true, fixed: 'left', key: 'status', title: 'Status', visible: true },
      { checked: false, fixed: 'unFixed', key: 'name', title: 'Name', visible: true }
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ dataIndex: 'status', fixed: 'left', key: 'status' });
  });
});

describe('useTable 搜索表单', () => {
  it('用路由参数覆盖初始值，重置时将表单、查询和 URL 恢复到业务默认值', async () => {
    const onSearchParamsChange = vi.fn();
    const result = renderUserTable({
      apiParams: { current: 2, keyword: '默认', size: 20 },
      onSearchParamsChange,
      routeSearch: '?keyword=Sky+Roc'
    });
    const input = renderSearchForm(result.current.searchProps);

    expect(input).toHaveValue('Sky Roc');
    expect(result.current.searchParams).toEqual({ current: 2, keyword: 'Sky Roc', size: 20 });
    expect(onSearchParamsChange).not.toHaveBeenCalled();
    await waitFor(() => expect(result.current.pageSize).toBe(20));

    fireEvent.change(input, { target: { value: '新关键词' } });
    expect(result.current.searchParams.keyword).toBe('Sky Roc');
    await act(() => result.current.searchProps.search());
    expect(result.current.searchParams).toEqual({ current: 1, keyword: '新关键词', size: 20 });
    expect(onSearchParamsChange).toHaveBeenLastCalledWith(result.current.searchParams);

    act(() => result.current.searchProps.reset());
    expect(input).toHaveValue('默认');
    expect(result.current.searchParams).toEqual({ current: 2, keyword: '默认', size: 20 });
    expect(onSearchParamsChange).toHaveBeenLastCalledWith(result.current.searchParams);
  });

  it('关闭 URL 同步时忽略路由参数，search(false) 保留当前页', async () => {
    const onSearchParamsChange = vi.fn();
    const result = renderUserTable({
      apiParams: { current: 4, keyword: '原值' },
      isChangeURL: false,
      onSearchParamsChange,
      routeSearch: '?keyword=ignored'
    });
    const input = renderSearchForm(result.current.searchProps);
    expect(input).toHaveValue('原值');

    fireEvent.change(input, { target: { value: '新值' } });
    await act(() => result.current.searchProps.search(false));

    expect(result.current.searchParams).toEqual({ current: 4, keyword: '新值', size: 10 });
    expect(onSearchParamsChange).not.toHaveBeenCalled();
  });

  it('校验失败时不提交查询或更新 URL', async () => {
    const apiFn = vi.fn(createEmptyUserResponse);
    const onSearchParamsChange = vi.fn();
    const result = renderUserTable({ immediate: false, onSearchParamsChange, queryHook: createUserQueryHook(apiFn) });
    renderSearchForm(result.current.searchProps);

    await act(async () => {
      await expect(result.current.run()).rejects.toMatchObject({
        errorFields: [{ errors: ['请输入关键词'], name: ['keyword'] }]
      });
    });
    expect(apiFn).not.toHaveBeenCalled();
    expect(onSearchParamsChange).not.toHaveBeenCalled();
  });

  it('没有指定业务默认值时，重置会清除路由条件并请求第一页', () => {
    const apiFn = vi.fn(createEmptyUserResponse);
    const result = renderUserTable({
      immediate: false,
      queryHook: createUserQueryHook(apiFn),
      routeSearch: '?keyword=Sky'
    });
    renderSearchForm(result.current.searchProps);
    act(() => result.current.reset());
    expect(apiFn).toHaveBeenCalledExactlyOnceWith({ current: 1, size: 10 });
  });
});

describe('useTable 分页与筛选', () => {
  it('将转换后的分页、跨页序号和自定义属性交给表格，移动端使用简洁分页', async () => {
    const result = renderUserTable({
      bordered: true,
      isMobile: true,
      pagination: { showSizeChanger: false },
      rowKey: 'name',
      transformer: () => ({
        data: [{ id: 1, name: 'Sky', status: '1' }],
        pageNum: 3,
        pageSize: 15,
        total: 33
      })
    });

    await waitFor(() => expect(result.current.tableProps.loading).toBe(false));
    expect(result.current.tableProps).toMatchObject({
      bordered: true,
      dataSource: [{ id: 1, index: 31, name: 'Sky' }],
      pagination: { current: 3, pageSize: 15, showSizeChanger: false, simple: true, total: 33 },
      rowKey: 'name'
    });
    const { pagination } = result.current;
    expect(pagination && pagination.showTotal?.(33, [31, 33])).toBe('Total 33 items');
  });

  it('隐藏总数时仍支持分页，分页信息缺省时回到第一页并沿用每页条数', async () => {
    const result = renderUserTable({ apiParams: { keyword: 'Sky' }, showTotal: false });
    expect(result.current.pagination).toMatchObject({ showTotal: undefined, simple: false });

    act(() => {
      result.current.tableProps.onChange?.(
        { current: 3, pageSize: 25 },
        {},
        {},
        { action: 'paginate', currentDataSource: [] }
      );
    });
    await waitFor(() => expect(result.current.pageNum).toBe(3));
    expect(result.current.searchParams).toEqual({ current: 3, keyword: 'Sky', size: 25 });

    act(() => {
      result.current.tableProps.onChange?.({}, {}, {}, { action: 'filter', currentDataSource: [] });
    });
    expect(result.current.searchParams).toEqual({ current: 1, keyword: 'Sky', size: 25 });
  });

  it('关闭分页后仍转发筛选和排序事件，优先使用业务返回的查询参数', () => {
    const onChange = vi.fn(() => ({ keyword: '已启用' }));
    const result = renderUserTable({ onChange, pagination: false });
    const args: TableOnChange<TableDataWithIndex<UserRecord>> = [
      { current: 5, pageSize: 20 },
      { status: ['1'] },
      { field: 'name', order: 'ascend' },
      { action: 'filter', currentDataSource: [] }
    ];

    expect(result.current.tableProps.pagination).toBe(false);
    act(() => result.current.tableProps.onChange?.(...args));
    expect(onChange).toHaveBeenCalledWith(...args);
    expect(result.current.searchParams).toEqual({ current: 1, keyword: '已启用', size: 10 });
  });

  it('业务回调没有返回参数时使用表格分页', () => {
    const result = renderUserTable({ onChange: vi.fn() });
    act(() => {
      result.current.tableProps.onChange?.(
        { current: 2, pageSize: 30 },
        {},
        {},
        { action: 'paginate', currentDataSource: [] }
      );
    });
    expect(result.current.searchParams).toEqual({ current: 2, size: 30 });
  });
});

function renderUserTable(options: Partial<UserTableConfig>) {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity, retry: false } } });
  const config: UserTableConfig = {
    columns: createUserColumns,
    queryHook: createUserQueryHook(createEmptyUserResponse),
    ...options
  };

  const Wrapper = (props: HookWrapperProps) => {
    const { children } = props;

    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };

  return renderHook(() => useTable(config), { wrapper: Wrapper }).result;
}

function renderSearchForm(props: TableSearchProps<UserSearchParams>) {
  render(
    <Form
      form={props.form}
      initialValues={props.searchParams}
    >
      <Form.Item
        name="keyword"
        rules={[{ message: '请输入关键词', required: true }]}
      >
        <input aria-label="关键词" />
      </Form.Item>
    </Form>
  );
  return screen.getByRole('textbox', { name: '关键词' });
}

function createUserColumns(): UserTableColumn[] {
  return [
    { dataIndex: 'name', key: 'name', title: 'Name' },
    { dataIndex: 'status', key: 'status', title: 'Status' }
  ];
}

async function createEmptyUserResponse(params: UserSearchParams): Promise<PaginatingQueryRecord<UserRecord>> {
  return {
    current: params.current,
    records: [],
    size: params.size,
    total: 0
  };
}

async function createUserPage(params: UserSearchParams): Promise<PaginatingQueryRecord<UserRecord>> {
  return {
    current: params.current,
    records: [{ id: params.current, name: `user-${params.current}`, status: '1' }],
    size: params.size,
    total: 40
  };
}

function createUserQueryHook(apiFn: (params: UserSearchParams) => Promise<PaginatingQueryRecord<UserRecord>>) {
  return function useUserQuery<Data = PaginatingQueryRecord<UserRecord>>(
    params: UserSearchParams,
    options?: TableQueryHookOptions<PaginatingQueryRecord<UserRecord>, Data>
  ) {
    return useQuery({
      ...options,
      queryFn: () => apiFn(params),
      queryKey: ['users', params]
    });
  };
}
