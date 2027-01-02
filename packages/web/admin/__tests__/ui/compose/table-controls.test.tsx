import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DragContent, TableHeaderOperation } from '@shell/ui/compose/table';
import type { TableColumnCheck } from '@shell/ui/compose/table';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}));

// Keep icon identifiers to locate drag handles without loading remote Iconify assets.
// 保留图标标识以定位拖拽手柄，避免 Iconify 在测试中加载远程资源。
vi.mock('@iconify/react', () => ({ Icon: 'span' }));

const NAME: TableColumnCheck = { checked: true, fixed: 'unFixed', key: 'name', title: '姓名', visible: true };
const ROLE: TableColumnCheck = { checked: false, fixed: 'right', key: 'role', title: '角色', visible: true };
const HIDDEN: TableColumnCheck = { checked: true, fixed: 'left', key: 'id', title: '编号', visible: false };

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('DragContent', () => {
  it('全选和取消全选只作用于可配置列，不改动固定位置和隐藏列', () => {
    const setColumnChecks = vi.fn();
    const { rerender } = render(
      <DragContent
        columns={[NAME, HIDDEN, ROLE]}
        setColumnChecks={setColumnChecks}
      />
    );
    const selectAll = screen.getByRole('checkbox', { name: 'common.selectAll' });

    expect(selectAll).toBePartiallyChecked();
    expect(screen.queryByText('编号')).not.toBeInTheDocument();

    fireEvent.click(selectAll);
    const checkedColumns = [NAME, HIDDEN, { ...ROLE, checked: true }];
    expect(setColumnChecks).toHaveBeenCalledWith(checkedColumns);

    rerender(
      <DragContent
        columns={checkedColumns}
        setColumnChecks={setColumnChecks}
      />
    );
    expect(selectAll).toBeChecked();

    fireEvent.click(selectAll);
    expect(setColumnChecks).toHaveBeenLastCalledWith([{ ...NAME, checked: false }, HIDDEN, ROLE]);
  });

  it('没有可配置列时禁用全选，忽略已勾选的隐藏列', () => {
    render(
      <DragContent
        columns={[HIDDEN]}
        setColumnChecks={vi.fn()}
      />
    );

    const selectAll = screen.getByRole('checkbox');
    expect(selectAll).toBeDisabled();
    expect(selectAll).not.toBeChecked();
    expect(selectAll).not.toBePartiallyChecked();
  });

  it('标题是渲染函数或缺失时回退到列键，未勾选的列禁用固定操作', () => {
    const setColumnChecks = vi.fn();
    const name = { ...NAME, title: () => '动态标题' };
    const role = { ...ROLE, title: null };
    render(
      <DragContent
        columns={[name, role]}
        setColumnChecks={setColumnChecks}
      />
    );

    const roleRow = screen.getByRole('button', { name: 'role' });
    expect(within(roleRow).getByRole('button')).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'name' }));
    expect(setColumnChecks).toHaveBeenCalledWith([{ ...name, checked: false }, role]);
  });

  it.each([
    ['unFixed', 'left'],
    ['left', 'right'],
    ['right', 'unFixed']
  ] as const)('只切换目标列的固定状态，从 %s 切换到 %s', (fixed, nextFixed) => {
    const setColumnChecks = vi.fn();
    render(
      <DragContent
        columns={[ROLE, { ...NAME, fixed }]}
        setColumnChecks={setColumnChecks}
      />
    );

    const row = screen.getByRole('button', { name: '姓名' });
    fireEvent.click(within(row).getByRole('button'));

    expect(setColumnChecks).toHaveBeenCalledWith([ROLE, { ...NAME, fixed: nextFixed }]);
  });

  it.each([
    { endY: 60, scenario: '拖到另一列时按完整列顺序移动', moved: true },
    { endY: 20, scenario: '拖回原列时不触发更新', moved: false },
    { endY: 200, scenario: '拖到列表外时不触发更新', moved: false },
    { endY: 60, scenario: '拖拽期间源列被移除时不触发更新', moved: false, removeSource: true }
  ])('$scenario', ({ endY, moved, removeSource }) => {
    const setColumnChecks = vi.fn();
    const { rerender } = render(
      <DragContent
        columns={[NAME, HIDDEN, ROLE]}
        setColumnChecks={setColumnChecks}
      />
    );

    // Supply bounds for two rows so dnd-kit can detect collisions without layout calculations in happy-dom.
    // happy-dom 不计算布局。为实际的 dnd-kit 碰撞检测提供两行的边界。
    const first = screen.getByRole('button', { name: '姓名' });
    const second = screen.getByRole('button', { name: '角色' });
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 40));
    vi.spyOn(second, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 40, 200, 40));

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fireEvent.pointerDown(first.querySelector('[icon="mdi:drag"]')!, {
      button: 0,
      clientX: 10,
      clientY: 20,
      isPrimary: true
    });
    fireEvent.pointerMove(document, { clientX: 10, clientY: 30 });
    fireEvent.pointerMove(document, { clientX: 10, clientY: endY });
    if (removeSource) {
      rerender(
        <DragContent
          columns={[HIDDEN, ROLE]}
          setColumnChecks={setColumnChecks}
        />
      );
    }
    fireEvent.pointerUp(document);

    // Wait for dnd-kit to remove its document click listener after release so it cannot affect the next test.
    // dnd-kit 在松手后延迟移除 document 上的点击拦截器，避免影响下一条用例。
    act(() => {
      vi.runOnlyPendingTimers();
    });

    if (moved) {
      expect(setColumnChecks).toHaveBeenCalledWith([HIDDEN, ROLE, NAME]);
    } else {
      expect(setColumnChecks).not.toHaveBeenCalled();
    }
  });
});

describe('TableHeaderOperation', () => {
  it('默认只提供刷新和列设置，打开设置后将变更传回表格', async () => {
    const refresh = vi.fn();
    const setColumnChecks = vi.fn();
    render(
      <TableHeaderOperation
        columns={[NAME, ROLE]}
        refresh={refresh}
        setColumnChecks={setColumnChecks}
      />
    );

    expect(screen.getAllByRole('button')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'common.refresh' }));
    expect(refresh).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'common.columnSetting' }));
    fireEvent.click(await screen.findByRole('checkbox', { name: '角色' }));
    expect(setColumnChecks).toHaveBeenCalledWith([NAME, { ...ROLE, checked: true }]);
  });

  it('添加立即生效，批量删除需先解除禁用并确认', async () => {
    const props = { add: vi.fn(), columns: [], onDelete: vi.fn(), refresh: vi.fn(), setColumnChecks: vi.fn() };
    const { rerender } = render(
      <TableHeaderOperation
        {...props}
        disabledDelete
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'common.add' }));
    expect(props.add).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'common.batchDelete' })).toBeDisabled();

    rerender(<TableHeaderOperation {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'common.batchDelete' }));
    expect(await screen.findByText('common.confirmDelete')).toBeInTheDocument();
    expect(props.onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(props.onDelete).toHaveBeenCalledOnce();
  });

  it('自定义操作只替换添加和批量删除，保留前后缀、文件操作和表格工具', () => {
    render(
      <TableHeaderOperation
        add={vi.fn()}
        columnSettingText="选择列"
        columns={[]}
        exportData={vi.fn()}
        exportText="导出表格"
        prefix="已选 2 项"
        refresh={vi.fn()}
        refreshText="重新加载"
        setColumnChecks={vi.fn()}
        suffix="共 5 项"
        onDelete={vi.fn()}
      >
        <button type="button">批量编辑</button>
      </TableHeaderOperation>
    );

    expect(screen.getByText('已选 2 项')).toBeInTheDocument();
    expect(screen.getByText('共 5 项')).toBeInTheDocument();
    expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual([
      '批量编辑',
      '导出表格',
      '重新加载',
      '选择列'
    ]);
  });

  it('导入 Excel 后交由调用方处理，异步失败后仍可再次选择文件', async () => {
    const send = vi.spyOn(XMLHttpRequest.prototype, 'send').mockImplementation(() => undefined);
    const importData = vi.fn().mockRejectedValueOnce(new Error('格式错误')).mockResolvedValueOnce(undefined);
    const { container } = render(
      <TableHeaderOperation
        columns={[]}
        importData={importData}
        refresh={vi.fn()}
        setColumnChecks={vi.fn()}
      />
    );

    async function selectFile(name: string) {
      const input = container.querySelector('input[type="file"]');
      expect(input).toHaveAttribute('accept', '.xlsx,.xls');
      const file = new File(['data'], name);
      await act(async () => {
        fireEvent.change(input!, { target: { files: [file] } });
      });
      expect(importData.mock.lastCall?.[0]).toBe(file);
    }

    await selectFile('无效.xls');
    await selectFile('有效.xlsx');
    expect(importData).toHaveBeenCalledTimes(2);
    expect(send).not.toHaveBeenCalled();
    expect(screen.queryByText('有效.xlsx')).not.toBeInTheDocument();
  });

  it('加载中的文件操作阻止重复触发，结束后可导出和下载模板', () => {
    const props = {
      columns: [],
      downloadTemplate: vi.fn(),
      exportData: vi.fn(),
      importData: vi.fn(),
      refresh: vi.fn(),
      setColumnChecks: vi.fn()
    };
    const { rerender } = render(
      <TableHeaderOperation
        {...props}
        exportLoading
        importLoading
        templateLoading
      />
    );

    expect(screen.getByRole('button', { name: /导入数据/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /导出数据/ }));
    fireEvent.click(screen.getByRole('button', { name: /下载模板/ }));
    expect(props.exportData).not.toHaveBeenCalled();
    expect(props.downloadTemplate).not.toHaveBeenCalled();

    rerender(<TableHeaderOperation {...props} />);
    expect(screen.getByRole('button', { name: /导入数据/ })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: /导出数据/ }));
    fireEvent.click(screen.getByRole('button', { name: /下载模板/ }));
    expect(props.exportData).toHaveBeenCalledOnce();
    expect(props.downloadTemplate).toHaveBeenCalledOnce();
  });
});
