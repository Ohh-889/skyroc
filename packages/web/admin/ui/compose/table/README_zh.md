# Table

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的列表页工具。用它搭建带查询、分页、列设置和增删改的 antd 表格页。

模块管理查询参数、分页、列设置和抽屉状态。宿主应用负责接口与查询 Hook、保存和删除、地址栏同步，以及列设置的持久化。

## 使用

统一从 `@shell/ui/compose` 导入。`create-skyroc` 生成的 Admin 项目已经配好别名、`QueryClientProvider`、antd 和语言包，业务列表页需要自行编写。

| 需求                                 | 使用                                                      |
| ------------------------------------ | --------------------------------------------------------- |
| antd 分页列表                        | `useTable`，配合 `TableHeaderOperation`、`useTableScroll` |
| 新增、编辑抽屉和行选择               | 再加 `useTableOperate`                                    |
| 使用其他表格组件，只复用查询和列状态 | `useHookTable`                                            |
| 只要列设置面板                       | `DragContent`                                             |

### 查询列表

先写查询 Hook。下面用内存数据代替接口，接入时替换 `fetchUserList` 即可。

```ts
// src/features/user-table/query.ts
import type { PaginatingQueryRecord, TableQueryHookOptions } from '@shell/ui/compose';
import { useQuery } from '@tanstack/react-query';

export interface User {
  id: number;
  name: string;
}

export interface UserSearchParams {
  current: number;
  name?: string | null;
  size: number;
}

type UserPage = PaginatingQueryRecord<User>;

const USERS: User[] = Array.from({ length: 35 }, (_, index) => ({ id: index + 1, name: `User ${index + 1}` }));

async function fetchUserList(params: UserSearchParams): Promise<UserPage> {
  const { current, name, size } = params;
  const matched = USERS.filter(user => user.name.includes(name ?? ''));

  return { current, records: matched.slice((current - 1) * size, current * size), size, total: matched.length };
}

export function useUserListQuery<Data = UserPage>(
  params: UserSearchParams,
  options?: TableQueryHookOptions<UserPage, Data>
) {
  return useQuery({
    ...options,
    queryFn: () => fetchUserList(params),
    queryKey: ['users', params]
  });
}
```

**查询 Hook 必须透传 `options`，并把 `params` 放进 `queryKey`。** `useTable` 通过 `options` 传入 `enabled` 和 `select`。漏传时，请求开关和数据转换都会失效。

```tsx
// src/features/user-table/UserTable.tsx
import { TableHeaderOperation, useTable, useTableScroll } from '@shell/ui/compose';
import type { TableColumn, TableDataWithIndex } from '@shell/ui/compose';
import { Button, Card, Form, Input, Table } from 'antd';

import { useUserListQuery } from './query';
import type { User } from './query';

type UserRow = TableDataWithIndex<User>;

const createColumns = (): TableColumn<UserRow>[] => [
  { dataIndex: 'index', key: 'index', title: '序号', width: 64 },
  { dataIndex: 'name', key: 'name', title: '姓名' }
];

export const UserTable = () => {
  const { scrollConfig, tableWrapperRef } = useTableScroll(600);
  const { columnChecks, getData, query, searchProps, setColumnChecks, tableProps } = useTable({
    apiParams: { current: 1, name: null, size: 10 },
    columns: createColumns,
    isChangeURL: false,
    queryHook: useUserListQuery
  });
  const { form, reset, search, searchParams } = searchProps;

  return (
    <div
      className="h-full min-h-500px"
      ref={tableWrapperRef}
    >
      <Form
        form={form}
        initialValues={searchParams}
        layout="inline"
        onFinish={() => search()}
      >
        <Form.Item
          label="姓名"
          name="name"
        >
          <Input allowClear />
        </Form.Item>
        <Button htmlType="submit">查询</Button>
        <Button onClick={reset}>重置</Button>
      </Form>
      <Card
        title="用户"
        extra={
          <TableHeaderOperation
            columns={columnChecks}
            loading={tableProps.loading}
            refresh={getData}
            setColumnChecks={setColumnChecks}
          />
        }
      >
        {query.isError && <p>加载失败：{query.error.message}</p>}
        <Table
          scroll={scrollConfig}
          size="small"
          {...tableProps}
        />
      </Card>
    </div>
  );
};
```

- 接口结构不同时，用 `transformer` 转成 `{ data, pageNum, pageSize, total }`。
- **在 `apiParams` 中列出所有查询字段**，没有默认值的写 `null`。`reset` 只覆盖 `apiParams` 里的表单字段，漏写的字段会留在输入框里。请求前会移除 `null` 和 `undefined`。
- 翻页时默认先显示空表。想保留上一页数据，传 `queryOptions: { placeholderData: keepPreviousData }`，`keepPreviousData` 从 `@tanstack/react-query` 导入。

### 新增、编辑和删除

`useTableOperate` 管理抽屉、表单、行选择和成功提示，保存和删除由业务代码完成。下面的组件可直接放进上例，传入 `useTable` 返回的 `columnChecks`、`data`、`getData`、`setColumnChecks` 和 `tableProps`。

```tsx
// src/features/user-table/UserCrudTable.tsx
import { TableHeaderOperation, useTableOperate } from '@shell/ui/compose';
import type { CustomTableProps, TableColumnCheck, TableDataWithIndex, TableOperateType } from '@shell/ui/compose';
import { Button, Drawer, Form, Input, Table } from 'antd';
import type { Key } from 'react';

import type { User } from './query';

type UserRow = TableDataWithIndex<User>;

interface UserCrudTableProps {
  /** Column settings from useTable. 列设置项，来自 useTable。 */
  columnChecks: TableColumnCheck[];
  /** Current rows, used to find the edited row by ID. 当前页数据，用于按 ID 查找编辑行。 */
  data: UserRow[];
  /** Refreshes the current page. 刷新当前页。 */
  getData: () => Promise<void>;
  /** Deletes users and throws on failure. 删除用户，失败时抛错。 */
  removeUsers: (ids: Key[]) => Promise<void>;
  /** Saves a user and throws on failure. The ID is undefined when creating. 保存用户，新增时 id 为 undefined，失败时抛错。 */
  saveUser: (id: number | undefined, values: Pick<User, 'name'>) => Promise<void>;
  /** Updates column settings. 更新列设置。 */
  setColumnChecks: (checks: TableColumnCheck[]) => void;
  /** Table props from useTable. 来自 useTable 的表格属性。 */
  tableProps: CustomTableProps<User>;
}

export const UserCrudTable = (props: UserCrudTableProps) => {
  const { columnChecks, data, getData, removeUsers, saveUser, setColumnChecks, tableProps } = props;

  const operate = useTableOperate<UserRow>(data, getData, submitUser);
  const { checkedRowKeys, editingData, generalPopupOperation, handleAdd, handleEdit, onBatchDeleted, rowSelection } =
    operate;
  const { form, handleSubmit, onClose, open, operateType } = generalPopupOperation;

  async function submitUser(values: UserRow, type: TableOperateType) {
    await saveUser(type === 'edit' ? editingData?.id : undefined, { name: values.name });
  }

  async function handleBatchDelete() {
    await removeUsers(checkedRowKeys);
    await onBatchDeleted();
  }

  return (
    <>
      <TableHeaderOperation
        add={handleAdd}
        columns={columnChecks}
        disabledDelete={checkedRowKeys.length === 0}
        refresh={getData}
        setColumnChecks={setColumnChecks}
        onDelete={handleBatchDelete}
      />
      <Table
        {...tableProps}
        rowSelection={rowSelection}
        onRow={record => ({ onDoubleClick: () => handleEdit(record.id) })}
      />
      <Drawer
        forceRender
        extra={<Button onClick={handleSubmit}>保存</Button>}
        open={open}
        title={operateType === 'add' ? '新增用户' : '编辑用户'}
        onClose={onClose}
      >
        <Form form={form}>
          <Form.Item
            label="姓名"
            name="name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
};
```

**必须传入第三个参数才会保存数据。** 省略时 `handleSubmit` 校验后直接提示成功。回调只收到已注册的表单字段，编辑 ID 从 `editingData` 读取。单行删除完成后调用 `onDeleted()`。

### 同步地址栏

`isChangeURL` 默认为 `true`，但模块不直接操作路由。传入 `routeSearch` 读取初始参数，传入 `onSearchParamsChange` 写回地址。

```ts
const navigate = useNavigate({ from: '/manage/role/' });
const { searchStr } = useLocation();

const table = useTable({
  apiParams: getRoleSearchInitialParams(),
  columns: createColumns,
  onSearchParamsChange: params => navigate({ search: () => params }),
  queryHook: useRoleListQuery,
  routeSearch: searchStr,
  transformParams: normalizeRoleSearchParams
});
```

地址中的值都是字符串。用 `transformParams` 校验并转换数字，推荐与路由的 `validateSearch` 共用一份 Zod schema。完整写法见仓库中的 `apps/admin-example/src/pages/(admin)/manage/role/index.tsx`。

## API

[useTable](#usetableconfig) · [useHookTable](#usehooktableconfig) · [useTableOperate](#usetableoperatedata-getdata-executeresactions) · [组件](#组件) · [函数](#函数) · [类型](#类型)

### `useTable(config)`

接收 `TableConfig<Params, Response, T>`，泛型可自动推断，但列工厂要标注返回类型 `TableColumn<TableDataWithIndex<T>>[]`，否则行类型可能推断错误。需要在 `QueryClientProvider` 和 react-i18next 环境中调用。

| 配置                   | 类型                                                  | 默认值          | 用途                                                                |
| ---------------------- | ----------------------------------------------------- | --------------- | ------------------------------------------------------------------- |
| `columns`              | `() => TableColumn<TableDataWithIndex<T>>[]`          | 必填            | 列工厂，每次渲染都会调用                                            |
| `queryHook`            | `TableQueryHook<Params, Response>`                    | 必填            | 查询 Hook，引用需保持为同一个 Hook                                  |
| `apiParams`            | `Partial<Params>`                                     | 第 1 页，10 条  | 初始和重置参数，会补齐 `current: 1`、`size: 10`。挂载后不再更新查询 |
| `transformer`          | `(response: Response) => PaginationData<T>`           | 见[函数](#函数) | 转换接口响应                                                        |
| `transformParams`      | `(params: Params) => Params`                          | 无              | 转换请求参数，不改变 `searchParams` 和地址。渲染时执行，须为纯函数  |
| `enabled`              | `boolean`                                             | `true`          | 是否允许自动查询                                                    |
| `immediate`            | `boolean`                                             | `true`          | 是否在挂载后查询。设为 `false` 时，首次提交、重置或刷新后启用       |
| `isChangeURL`          | `boolean`                                             | `true`          | 是否读取 `routeSearch` 并触发 `onSearchParamsChange`                |
| `routeSearch`          | `string`                                              | `''`            | 查询字符串，可带 `?`。仅初始化时读取，优先于 `apiParams`            |
| `onSearchParamsChange` | `(params: Partial<Params>) => void`                   | 无              | 提交、翻页或重置时收到完整参数，首次挂载不触发                      |
| `onChange`             | `(...args: TableOnChange) => Partial<Params> \| void` | 无              | antd 表格变化。返回对象时，用它替代默认的 `current`、`size` 更新    |
| `onFetched`            | `(data) => Promise<void> \| void`                     | 无              | 得到转换后的新数据时调用，参数为带序号的 `PaginationData`           |
| `queryOptions`         | `TableQueryOptions<Response, T>`                      | 无              | 其余 React Query 选项，如 `staleTime`、`placeholderData`            |
| `pagination`           | `false \| TablePaginationConfig`                      | 内置配置        | 覆盖内置分页。`false` 只隐藏分页器，请求仍带分页参数                |
| `showTotal`            | `boolean`                                             | `true`          | 是否显示总条数                                                      |
| `isMobile`             | `boolean`                                             | `false`         | 是否使用简洁分页                                                    |
| `getColumnVisible`     | `(column) => boolean`                                 | 全部为 `true`   | 列是否出现在设置面板中。返回 `false` 不会隐藏表格列                 |
| `rowKey`               | `TableProps['rowKey']`                                | `'id'`          | antd 行键                                                           |

其他 antd `TableProps`（如 `scroll`、`size`、`rowSelection`）会原样放入 `tableProps`。内置每页条数选项为 10、15、20、25、30。

返回值：

| 字段                              | 类型与用途                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------ |
| `tableProps`                      | 直接展开到 antd `Table`，含列、数据、加载状态、分页、`onChange` 和 `rowKey`    |
| `searchProps`                     | `{ form, reset, search, searchParams }`，传给查询表单                          |
| `form`                            | 查询表单的 antd `FormInstance`                                                 |
| `run(isResetCurrent = true)`      | 校验并提交表单，返回 `Promise<void>`。默认回到第 1 页，传 `false` 保留当前页码 |
| `reset()`                         | 恢复 `apiParams` 中的表单字段，并提交重置参数                                  |
| `getData()`                       | 重新请求当前参数，返回 `Promise<void>`                                         |
| `updateSearchParams(params)`      | 合并并提交参数，不更新表单                                                     |
| `resetSearchParams()`             | 只重置查询参数，不更新表单                                                     |
| `searchParams`                    | 已提交的 `Partial<Params>`                                                     |
| `data`、`total`                   | 带 `index` 的当前页数据和总条数                                                |
| `pageNum`、`pageSize`             | 来自响应的分页值                                                               |
| `loading`、`empty`                | 是否正在请求（含后台刷新）、是否在未请求时没有数据                             |
| `query`                           | 完整的 `UseQueryResult`，用 `query.error` 处理错误                             |
| `pagination`                      | 生成的分页配置，或 `false`                                                     |
| `columns`                         | 应用列设置后的列                                                               |
| `columnChecks`、`setColumnChecks` | 列设置及其更新函数，传给工具栏                                                 |
| `reloadColumns()`                 | 重新读取列定义，保留用户的显隐、固定和顺序                                     |

`searchProps.search` 就是 `run`。

### `useHookTable(config)`

不依赖 antd 表格结构的核心 Hook，接收 `HookTableConfig<Params, Response, T, Column>`，返回 `HookTableResult<Params, T, Column>`。返回值与上表相同，但没有 `tableProps`、`searchProps`、`form`、`run`、`reset` 和 `pagination`。

`columns`、`queryHook`、`apiParams`、`enabled`、`immediate`、`onFetched`、`onSearchParamsChange`、`queryOptions`、`transformParams` 与 `useTable` 含义相同。差异如下。

| 配置              | 要求                                                                |
| ----------------- | ------------------------------------------------------------------- |
| `getColumnChecks` | 必填，`(columns: Column[]) => TableColumnCheck[]`                   |
| `getColumns`      | 必填，`(columns: Column[], checks: TableColumnCheck[]) => Column[]` |
| `transformer`     | 必填，没有默认实现                                                  |
| `resetParams`     | 可选，默认使用 `apiParams`，仅首次渲染时读取                        |
| `isChangeURL`     | 默认 `false`，只控制 `onSearchParamsChange`。没有 `routeSearch`     |

### `useTableOperate(data, getData, executeResActions?)`

泛型 `T` 需满足 `TableData`，即必须有 `id`。

| 参数                | 类型                                                                  | 用途                                           |
| ------------------- | --------------------------------------------------------------------- | ---------------------------------------------- |
| `data`              | `T[]`                                                                 | 按 ID 编辑时在其中查找                         |
| `getData`           | `(isResetCurrent?: boolean) => Promise<void>`                         | 操作后刷新。删除后传 `false`，保存后不传参数   |
| `executeResActions` | `(values: T, operateType: TableOperateType) => void \| Promise<void>` | 保存数据。失败时抛错，可保留抽屉并跳过成功提示 |

| 返回字段                                     | 用途                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| `handleAdd()`                                | 清空表单并打开新增抽屉                                                   |
| `handleEdit(idOrData)`                       | 按 ID 或完整行填充表单，打开编辑抽屉                                     |
| `generalPopupOperation`                      | `{ form, handleSubmit, onClose, open, operateType }`，传给抽屉或弹窗     |
| `editingData`、`operateType`                 | 正在编辑的行（或 `undefined`）、`'add'` 或 `'edit'`                      |
| `drawerVisible`、`openDrawer`、`closeDrawer` | 直接控制可见性，不处理表单。正常关闭请用 `generalPopupOperation.onClose` |
| `checkedRowKeys`、`onSelectChange(keys)`     | 已选行键及更新函数                                                       |
| `rowSelection`                               | antd 复选框列配置                                                        |
| `onDeleted()`                                | 提示删除成功并刷新，不发删除请求                                         |
| `onBatchDeleted()`                           | 同上，并清空选择                                                         |

### 组件

`TableHeaderOperation` 按顺序渲染前缀、新增与批量删除、导入、导出、模板下载、刷新、列设置和后缀。

| 属性                                                             | 必填或默认值          | 用途                                      |
| ---------------------------------------------------------------- | --------------------- | ----------------------------------------- |
| `columns`、`setColumnChecks`                                     | 必填                  | 列设置项 `TableColumnCheck[]` 和更新函数  |
| `refresh`                                                        | 必填                  | 刷新回调                                  |
| `loading`                                                        | `false`               | 刷新图标是否旋转                          |
| `add`、`onDelete`                                                | 不传则隐藏            | 新增、确认后的批量删除                    |
| `disabledDelete`                                                 | `false`               | 禁用批量删除                              |
| `importData(file: File)`                                         | 不传则隐藏            | 选择 `.xlsx` 或 `.xls` 后调用，不自动上传 |
| `exportData`、`downloadTemplate`                                 | 不传则隐藏            | 导出、下载模板                            |
| `importLoading`、`exportLoading`、`templateLoading`              | `false`               | 对应按钮的加载状态                        |
| `addText`、`batchDeleteText`、`refreshText`、`columnSettingText` | 当前语言的 `common.*` | 覆盖按钮文案                              |
| `importText`、`exportText`、`templateText`                       | `导入数据` 等固定中文 | 多语言页面需自行传入                      |
| `children`                                                       | 无                    | 替换新增和批量删除，其他按钮保留          |
| `prefix`、`suffix`、`itemAlign`                                  | 无                    | 两端的附加内容、antd `Space` 的 `align`   |

操作回调类型均为 `() => Promise<void> | void`，`importData` 除外。

`DragContent` 是独立的列设置面板，只接收必填的 `columns` 和 `setColumnChecks`。支持全选、显隐、拖拽排序，并按左固定、右固定、不固定的顺序切换。

### 函数

| 函数                                              | 返回值与用途                                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `useTableScroll(scrollX = 702)`                   | `{ scrollConfig: { x, y }, tableWrapperRef }`。把 ref 绑定到高度确定的 `div`，`y` 为容器高度减 160px，测量前为 `undefined` |
| `getTableScrollX(columns, minWidth = 120)`        | `number`，累加每列的 `width ?? minWidth ?? 默认值`。宽度须能转为数字，百分比会得到 `NaN`                                   |
| `defaultTableTransformer(response?)`              | `PaginationData<T>`，读取 `{ current, records, size, total }`，缺失时依次用 1、空数组、10、0                               |
| `formatSearchParams(params = {})`                 | 移除 `null` 和 `undefined`，保留 `false`、`0` 和空字符串                                                                   |
| `getAntdColumnChecks(columns, getColumnVisible?)` | 从 antd 列生成 `TableColumnCheck[]`                                                                                        |
| `getAntdColumns(columns, checks)`                 | 按设置过滤、排序和固定列                                                                                                   |

### 类型

以下类型均从 `@shell/ui/compose` 用 `import type` 导入。

| 类型                                                    | 含义                                                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `PaginatingQueryRecord<T>`                              | 默认接口结构 `{ current, records: T[], size, total }`                                           |
| `PaginationData<T>`                                     | 标准分页数据 `{ data: T[], pageNum, pageSize, total }`                                          |
| `TableDataWithIndex<T>`                                 | 行数据加连续序号 `index: number`                                                                |
| `TableData`                                             | 含 `id: Key` 的行数据                                                                           |
| `TableColumn<T>`                                        | 单个 antd 列定义                                                                                |
| `TableColumnCheck`                                      | `{ key, title, checked, fixed, visible }`。`checked` 控制渲染，`visible` 控制是否出现在设置面板 |
| `TableColumnFixed`、`TableColumnCheckTitle`             | `'left' \| 'right' \| 'unFixed'`，`ReactNode` 或返回它的函数                                    |
| `TableOperateType`                                      | `'add' \| 'edit'`                                                                               |
| `TableOnChange<T>`                                      | antd `onChange` 的参数元组                                                                      |
| `TableQueryHook<Params, Response>`                      | `queryHook` 的函数类型                                                                          |
| `TableQueryHookOptions<Response, Data>`                 | 编写查询 Hook 时的 `options` 类型，不含 `queryKey` 和 `queryFn`                                 |
| `TableQueryOptions<Response, T>`                        | `useTable` 的 `queryOptions`，还排除了 `enabled` 和 `select`                                    |
| `TableConfig`、`HookTableConfig`、`HookTableResult`     | 上述 Hook 的配置和返回类型                                                                      |
| `CustomTableProps<T>`                                   | `tableProps` 的类型，`T` 为不带序号的行                                                         |
| `TableSearchProps<T>`                                   | `searchProps` 的类型，`T` 为查询参数                                                            |
| `GeneralPopupOperationProps<T>`                         | `generalPopupOperation` 的类型                                                                  |
| `TableApiFn<Params, Response>`                          | `(params: Params) => Promise<Response>`                                                         |
| `GetTableData<A>`、`GetTableDataFromResponse<Response>` | 从接口函数或默认响应结构提取行类型，不匹配时为 `never`                                          |
| `TableQueryKeyBuilder<A>`                               | 根据接口参数生成 `QueryKey` 的函数                                                              |

## 设计

表格分为两层。`useHookTable` 管理查询参数、请求状态和列设置，`useTable` 在其上加入 antd 表单、分页和列转换。

```mermaid
flowchart LR
  Form[查询表单 / 翻页] --> Params[searchParams]
  Params -->|transformParams| Query[queryHook]
  Query -->|transformer + index| Props[tableProps]
  Params -->|onSearchParamsChange| URL[宿主路由]
  Checks[columnChecks] --> Props
```

- **注入查询 Hook**，而非接口函数。查询键留在业务侧，其他页面可以复用缓存，并按同一个键失效。
- **注入路由同步**，表格因此不绑定具体路由，也能用在弹窗等没有地址的场景。
- **列定义和列设置分开保存**。切换语言或权限时可以更新列定义，同时保留用户的选择。列设置只在内存中，持久化由宿主处理。

## 行为约定

### 查询与分页

| 场景               | 预期行为                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------ |
| 参数优先级         | 初始值为默认分页、`apiParams`、`routeSearch`，后者覆盖前者。重置时忽略 `routeSearch`       |
| 提交相同参数       | 查询键不变，不会重新请求。强制刷新用 `getData()`                                           |
| 浏览器前进、后退   | `routeSearch` 只读一次，已挂载的表格不会跟随地址变化                                       |
| 切换到未缓存的页   | 加载期间 `data` 为空，`total` 为 0，`pageNum` 为 1。用 `placeholderData` 保留旧数据        |
| `enabled: false`   | 阻止自动查询，但 `getData()` 仍会请求                                                      |
| `immediate: false` | 首次查询优先用 `run()`。直接调用 `getData()` 时，如果 `staleTime` 为 0，可能请求两次       |
| 请求失败           | `getData()` 不会抛错，已有数据保留。首次失败时 `empty` 也为 `true`，先检查 `query.isError` |
| 刷新后数据未变     | React Query 复用旧引用，`onFetched` 不会再次触发。回调抛出的异步错误会被忽略               |
| 序号               | 按响应的页码和每页条数连续计算，`transformer` 必须返回数字                                 |

### 列设置

| 场景                   | 预期行为                                                                  |
| ---------------------- | ------------------------------------------------------------------------- |
| 列标识                 | 依次取 `key`、`dataIndex`，数组用 `.` 连接。标识须唯一且稳定              |
| 没有标识的列           | 始终渲染在最前面，不出现在设置面板中                                      |
| 语言、权限或列定义变化 | 列内容随渲染更新，但设置面板标题和新增列要调用 `reloadColumns()` 后才生效 |
| 列的 `fixed`           | 识别 `true`、`'left'`、`'right'`。`'start'` 和 `'end'` 会被当作不固定     |
| 标题为函数             | 设置面板显示列标识                                                        |

### 增删改

- `handleSubmit` 依次校验、执行回调、提示成功、关闭抽屉、刷新。校验或回调失败时会抛错，后续步骤不执行。
- 新增和编辑的成功提示都是 `common.updateSuccess`。提示使用 antd 静态 `message`，不读取 `ConfigProvider` 的主题。
- `handleEdit(id)` 在 `data` 中找不到对应行时不执行任何操作，也不打开抽屉。数据不在当前页时传入完整行。
- `useTable` 的 `getData()` 忽略参数，保存和删除后都停留在当前页。删空最后一页时，由业务调用 `updateSearchParams` 回退页码。
- `importData` 的异步错误会被忽略，在回调内自行提示。

## 开发与维护

| 修改目标                     | 涉及文件                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| 查询参数、请求、序号或列合并 | [hooks.ts](./hooks.ts)                                                                       |
| antd 表单、分页或列转换      | [use-table.ts](./use-table.ts)                                                               |
| 抽屉、选择和提交流程         | [use-table-operate.ts](./use-table-operate.ts)                                               |
| 滚动尺寸                     | [use-table-scroll.ts](./use-table-scroll.ts)                                                 |
| 工具栏、列设置面板           | [TableHeaderOperation.tsx](./TableHeaderOperation.tsx)、[DragContent.tsx](./DragContent.tsx) |
| 公开类型、对外导出           | [types.ts](./types.ts)、[index.ts](./index.ts)                                               |
| 内置文案                     | [各语言目录](../../../i18n/langs) 的 `common.json` 和 `datatable.json`                       |

- 新增 `useTable` 配置时，在 `useTable` 中解构，避免它随剩余属性传给 antd `Table`。请求相关的配置还要加到 `HookTableConfig` 并传给 `useHookTable`。
- `hooks.ts` 不依赖 antd，antd 相关逻辑放在 `use-table.ts`，这样其他表格组件也能使用核心 Hook。
- 不导入 `@/*` 等宿主路径。业务列、接口、权限判断、校验规则和导入导出实现留在宿主应用。

## 验证

在 Skyroc 仓库根目录运行模块测试和类型检查。用例位于 `packages/web/admin/__tests__/ui/compose`。

```bash
pnpm --filter @skyroc/web-admin-shell test ui/compose/table ui/compose/use-table
pnpm --filter @skyroc/web-admin-shell typecheck
```

运行 `pnpm --filter admin-example dev`，登录后打开 `http://localhost:9528/manage/role`。查询和翻页应更新列表与地址，列设置应立即改变表格，点击「编辑」应打开已填充的抽屉。这个示例没有接入保存和删除接口，操作后只显示成功提示并刷新。

独立项目不包含 Shell 测试。在项目根目录运行 `pnpm typecheck` 和 `pnpm build`，再将上面的 `UserTable` 放到业务页面。应看到 35 条数据，查询 `User 3` 后剩 7 条。
