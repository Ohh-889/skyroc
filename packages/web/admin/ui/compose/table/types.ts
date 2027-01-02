import type { QueryKey, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { FormInstance, TablePaginationConfig, TableProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Key, ReactNode } from 'react';

/** Function that fetches table data. 表格接口函数类型。 */
export type TableApiFn<Params = any, Response = PaginatingQueryRecord<any>> = (params: Params) => Promise<Response>;

/** Minimum response shape for a paginated API. 后端分页列表的最小结构。 */
export interface PaginatingQueryRecord<T = any> {
  /** Current page number. 当前页码。 */
  current: number;
  /** List of records. 数据列表。 */
  records: T[];
  /** Number of records per page. 每页条数。 */
  size: number;
  /** Total record count. 总条数。 */
  total: number;
}

/** Infer the row type from a paginated API function. 从分页接口响应中提取列表项类型。 */
export type GetTableData<A extends TableApiFn> =
  Awaited<ReturnType<A>> extends PaginatingQueryRecord<infer T> ? T : never;

/** Extract the row type from a paginated response type. 从分页接口响应类型中提取列表项类型。 */
export type GetTableDataFromResponse<Response> = Response extends PaginatingQueryRecord<infer T> ? T : never;

/** Table row with a sequence number. 带序号的表格行数据。 */
export type TableDataWithIndex<T> = T & {
  /** Sequential row number in the current result set. 当前查询结果中的连续序号。 */
  index: number;
};

/** Ant Design table column definition. Ant Design 表格列定义。 */
export type TableColumn<T = any> = ColumnsType<T>[number];

/** Column pinning position. 表格列固定位置。 */
export type TableColumnFixed = 'left' | 'right' | 'unFixed';

/** Column title displayed in the settings panel. 列设置面板中展示的列标题。 */
export type TableColumnCheckTitle = ReactNode | ((...args: any[]) => ReactNode);

/** Settings for one table column. 表格列设置项。 */
export interface TableColumnCheck {
  /** Whether to render this column. 列是否参与表格渲染。 */
  checked: boolean;
  /** Pin the column to either side or unpin it. 列固定到左侧、右侧，或取消固定。 */
  fixed: TableColumnFixed;
  /** Stable unique column key. 列的稳定唯一标识。 */
  key: string;
  /** Title shown in the column settings panel. 列设置面板中展示的标题。 */
  title: TableColumnCheckTitle;
  /** Whether to list this column in the settings panel. 列是否出现在列设置面板中。 */
  visible: boolean;
}

/** Normalized page of results. 标准分页数据。 */
export interface PaginationData<T = any> {
  /** Records on the current page. 当前页数据。 */
  data: T[];
  /** Current page number. 当前页码。 */
  pageNum: number;
  /** Number of records per page. 每页条数。 */
  pageSize: number;
  /** Total record count. 总条数。 */
  total: number;
}

/** Table operation type. 表格操作类型。 */
export type TableOperateType = 'add' | 'edit';

/** Base table row fields. 表格行基础数据。 */
export interface TableData {
  /** Stable primary key for the row. 表格行的稳定业务主键。 */
  id: Key;
  /** Application-specific fields. 业务字段。 */
  [key: string]: any;
}

/** Arguments passed to the table change handler. 表格变化回调参数。 */
export type TableOnChange<T = any> = Parameters<NonNullable<TableProps<T>['onChange']>>;

/** Build a React Query key from request parameters. 根据请求参数生成 React Query key。 */
export type TableQueryKeyBuilder<A extends TableApiFn> = (params: Parameters<A>[0]) => QueryKey;

/** React Query options accepted by the table query hook. 表格查询 Hook 可接收的 React Query 配置。 */
export type TableQueryHookOptions<Response, Data = Response> = Omit<
  UseQueryOptions<Response, Error, Data, QueryKey>,
  'queryFn' | 'queryKey'
>;

/** Table query hook whose caller defines queryKey and queryFn. 表格查询 Hook 类型，消费侧负责声明 queryKey 和 queryFn。 */
export type TableQueryHook<Params, Response> = <Data = Response>(
  params: Params,
  options?: TableQueryHookOptions<Response, Data>
) => UseQueryResult<Data, Error>;

/**
 * React Query options. The table and query hooks manage enabled, select, queryKey, and queryFn.
 *
 * React Query 配置，enabled/select/queryKey/queryFn 由表格 Hook 和查询 Hook 接管。
 */
export type TableQueryOptions<Response, T> = Omit<
  TableQueryHookOptions<Response, PaginationData<TableDataWithIndex<T>>>,
  'enabled' | 'queryFn' | 'queryKey' | 'select'
>;

/** Core table hook options. 核心表格 Hook 配置。 */
export interface HookTableConfig<Params, Response, T, Column> {
  /** Initial query parameters, typically pagination and search form defaults. 初始查询参数，通常包含分页和查询表单默认值。 */
  apiParams?: Partial<Params>;
  /** Column factory that can rebuild columns when permissions or translations change. 表格列工厂，允许消费侧按权限或国际化重新生成列。 */
  columns: () => Column[];
  /** Whether the application allows the query to run. 外部业务是否允许发起查询。 */
  enabled?: boolean;
  /** Build column settings from column definitions. 从列定义生成列设置项。 */
  getColumnChecks: (columns: Column[]) => TableColumnCheck[];
  /** Build the rendered columns from column settings. 根据列设置项生成最终渲染列。 */
  getColumns: (columns: Column[], checks: TableColumnCheck[]) => Column[];
  /** Whether to fetch immediately on mount. 是否首次挂载后立即请求。 */
  immediate?: boolean;
  /** Whether to sync submitted parameters to the external router. 是否把提交后的查询参数同步给外部路由。 */
  isChangeURL?: boolean;
  /** Called when the query completes. 查询完成后的业务回调。 */
  onFetched?: (data: PaginationData<TableDataWithIndex<T>>) => Promise<void> | void;
  /** Sync changes to query parameters with external state. 查询参数变化时的外部同步回调。 */
  onSearchParamsChange?: (params: Partial<Params>) => void;
  /** Create a React Query query for the current parameters. 根据当前查询参数创建 React Query 查询。 */
  queryHook: TableQueryHook<Params, Response>;
  /** Additional options forwarded to React Query. 透传给 React Query 的附加配置。 */
  queryOptions?: TableQueryOptions<Response, T>;
  /** Parameters used when resetting the query. 重置查询时使用的参数。 */
  resetParams?: Partial<Params>;
  /** Normalize the API response into a page of results. 把接口响应转换成标准分页数据。 */
  transformer: (response: Response) => PaginationData<T>;
  /** Transform parameters before sending the request. 接口请求前的参数转换。 */
  transformParams?: (params: Params) => Params;
}

/** Values returned by the core table hook. 核心表格 Hook 返回值。 */
export interface HookTableResult<Params, T, Column> {
  /** Configurable column settings. 可配置的列设置项。 */
  columnChecks: TableColumnCheck[];
  /** Final columns passed to the table. 最终传给表格组件的列。 */
  columns: Column[];
  /** Records on the current page. 当前页数据。 */
  data: TableDataWithIndex<T>[];
  /** Whether the current query returned no records. 当前查询是否为空结果。 */
  empty: boolean;
  /** Refetch the current query. 重新请求当前查询。 */
  getData: () => Promise<void>;
  /** Whether the current query is fetching data. 当前查询是否正在请求。 */
  loading: boolean;
  /** Current page number. 当前页码。 */
  pageNum: number;
  /** Number of records per page. 每页条数。 */
  pageSize: number;
  /** Underlying React Query result. 底层 React Query 查询结果。 */
  query: UseQueryResult<PaginationData<TableDataWithIndex<T>>, Error>;
  /** Rebuild column settings from the factory while preserving user preferences. 重新从列工厂生成列设置项，并保留用户设置。 */
  reloadColumns: () => void;
  /** Reset the query to its defaults. 用默认参数重置查询。 */
  resetSearchParams: () => void;
  /** Currently submitted query parameters. 当前已提交的查询参数。 */
  searchParams: Partial<Params>;
  /** Update column settings. 更新列设置项。 */
  setColumnChecks: (checks: TableColumnCheck[]) => void;
  /** Total record count. 总条数。 */
  total: number;
  /** Merge changes into the query parameters. 合并更新查询参数。 */
  updateSearchParams: (params: Partial<Params>) => void;
}

/** Table options. 表格配置。 */
export interface TableConfig<Params, Response, T = GetTableDataFromResponse<Response>> extends Omit<
  TableProps<TableDataWithIndex<T>>,
  'columns' | 'dataSource' | 'loading' | 'onChange' | 'pagination' | 'rowKey'
> {
  /** Default API query parameters. 接口默认查询参数。 */
  apiParams?: Partial<Params>;
  /** Ant Design table column factory. Ant Design 表格列工厂。 */
  columns: () => TableColumn<TableDataWithIndex<T>>[];
  /** Whether the application allows the query to run. 外部业务是否允许发起查询。 */
  enabled?: boolean;
  /** Determine whether to list a column in the settings panel. 判断列是否出现在列设置面板中。 */
  getColumnVisible?: (column: TableColumn<TableDataWithIndex<T>>) => boolean;
  /** Whether to fetch immediately on mount. 是否首次挂载后立即请求。 */
  immediate?: boolean;
  /** Whether to read and sync route search parameters. 是否读取并同步路由查询参数。 */
  isChangeURL?: boolean;
  /** Whether to use compact pagination on mobile. 是否使用移动端简洁分页。 */
  isMobile?: boolean;
  /** Called when pagination, filters, or sorting change. 表格分页、筛选、排序变化回调。 */
  onChange?: (...args: TableOnChange<TableDataWithIndex<T>>) => Partial<Params> | void;
  /** Called when the query completes. 查询完成后的业务回调。 */
  onFetched?: (data: PaginationData<TableDataWithIndex<T>>) => Promise<void> | void;
  /** Sync query parameter changes to the external router. 查询参数变化时的外部路由同步回调。 */
  onSearchParamsChange?: (params: Partial<Params>) => void;
  /** Pagination options. Pass false to disable pagination. 分页配置；传 false 可关闭分页。 */
  pagination?: false | TablePaginationConfig;
  /** Create a React Query query for the current parameters. 根据当前查询参数创建 React Query 查询。 */
  queryHook: TableQueryHook<Params, Response>;
  /** Additional options forwarded to React Query. 透传给 React Query 的附加配置。 */
  queryOptions?: TableQueryOptions<Response, T>;
  /** Current route search string used to initialize query parameters. 当前路由查询字符串，用于初始化查询参数。 */
  routeSearch?: string;
  /** Ant Design table row key. Ant Design 表格行 key。 */
  rowKey?: TableProps<TableDataWithIndex<T>>['rowKey'];
  /** Whether to display the total record count. 是否展示总数。 */
  showTotal?: boolean;
  /** Normalize the API response into a page of results. 把接口响应转换成标准分页数据。 */
  transformer?: (response: Response) => PaginationData<T>;
  /** Transform parameters before sending the request. 接口请求前的参数转换。 */
  transformParams?: (params: Params) => Params;
}

/** Custom table props. 自定义表格 Props。 */
export type CustomTableProps<T> = Omit<TableProps<TableDataWithIndex<T>>, 'loading'> & {
  /** Whether the table displays a loading indicator. 当前表格是否展示加载状态。 */
  loading: boolean;
};

/** Table search props. 表格搜索 Props。 */
export interface TableSearchProps<T = any> {
  /** Ant Design form instance. Ant Design 表单实例。 */
  form: FormInstance<T>;
  /** Reset the search form. 重置查询表单。 */
  reset: () => void;
  /** Submit the search form. 提交查询表单。 */
  search: (isResetCurrent?: boolean) => Promise<void>;
  /** Currently submitted query parameters. 当前已提交的查询参数。 */
  searchParams: T;
}

/** Shared modal action props. 通用弹窗操作 Props。 */
export interface GeneralPopupOperationProps<T extends TableData = TableData> {
  /** Ant Design form instance. Ant Design 表单实例。 */
  form: FormInstance<T>;
  /** Submit the modal form. 提交弹窗表单。 */
  handleSubmit: () => Promise<void>;
  /** Close the modal. 关闭弹窗。 */
  onClose: () => void;
  /** Whether the modal is open. 弹窗是否打开。 */
  open: boolean;
  /** Current operation type. 当前操作类型。 */
  operateType: TableOperateType;
}
