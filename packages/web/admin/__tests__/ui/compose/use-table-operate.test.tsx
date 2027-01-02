import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { Form, Input, message } from 'antd';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { TableOperateType } from '@shell/ui/compose/table/types';
import { useTableOperate } from '@shell/ui/compose/table/use-table-operate';

vi.mock('antd', async importOriginal => {
  const { Form: RealForm, Input: RealInput } = await importOriginal<typeof import('antd')>();

  return { Form: RealForm, Input: RealInput, message: { success: vi.fn() } };
});

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const ROWS = [{ id: 0, name: '李明' }];
type Row = (typeof ROWS)[number];

function renderOperation(save?: (row: Row, action: TableOperateType) => Promise<void>) {
  const getData = vi.fn<(isResetCurrent?: boolean) => Promise<void>>().mockResolvedValue(undefined);
  const { result } = renderHook(() => useTableOperate(ROWS, getData, save));

  render(
    <Form form={result.current.generalPopupOperation.form}>
      <Form.Item
        hidden
        name="id"
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="name"
        rules={[{ message: '请填写姓名', required: true }]}
      >
        <Input aria-label="姓名" />
      </Form.Item>
    </Form>
  );

  return { getData, result };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useTableOperate', () => {
  it('通过主键回填编辑数据，切换到新增时清除旧值，取消后丢弃草稿', () => {
    const { result } = renderOperation();

    expect(result.current.drawerVisible).toBe(false);
    act(() => result.current.handleEdit(0));
    expect(result.current.generalPopupOperation).toMatchObject({ open: true, operateType: 'edit' });
    expect(result.current.editingData).toEqual(ROWS[0]);
    expect(screen.getByRole('textbox')).toHaveValue('李明');

    act(() => result.current.handleAdd());
    expect(result.current.generalPopupOperation).toMatchObject({ open: true, operateType: 'add' });
    expect(result.current.editingData).toBeUndefined();
    expect(screen.getByRole('textbox')).toHaveValue('');

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '草稿' } });
    act(() => result.current.generalPopupOperation.onClose());
    expect(result.current.drawerVisible).toBe(false);
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('找不到目标主键时不打开抽屉，也不会误填其他行的数据', () => {
    const { result } = renderOperation();

    act(() => result.current.handleEdit(99));

    expect(result.current.drawerVisible).toBe(false);
    expect(result.current.editingData).toBeUndefined();
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('支持直接传入当前页之外的记录，在编辑保存成功后关闭并刷新', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { getData, result } = renderOperation(save);

    act(() => result.current.handleEdit({ id: 9, name: '王丽' }));
    expect(screen.getByRole('textbox')).toHaveValue('王丽');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '王莉' } });
    await act(() => result.current.generalPopupOperation.handleSubmit());

    expect(save).toHaveBeenCalledExactlyOnceWith({ id: 9, name: '王莉' }, 'edit');
    expect(message.success).toHaveBeenCalledExactlyOnceWith('common.updateSuccess');
    expect(result.current.generalPopupOperation.open).toBe(false);
    expect(result.current.editingData).toBeUndefined();
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(getData).toHaveBeenCalledExactlyOnceWith();
  });

  it('校验失败时保持抽屉打开，不执行保存或刷新', async () => {
    const save = vi.fn();
    const { getData, result } = renderOperation(save);

    act(() => result.current.handleAdd());
    await act(async () => {
      await expect(result.current.generalPopupOperation.handleSubmit()).rejects.toMatchObject({
        errorFields: [{ errors: ['请填写姓名'], name: ['name'] }]
      });
    });

    expect(result.current.drawerVisible).toBe(true);
    expect(save).not.toHaveBeenCalled();
    expect(message.success).not.toHaveBeenCalled();
    expect(getData).not.toHaveBeenCalled();
  });

  it('保存失败时保留用户输入并透传异常，允许再次提交', async () => {
    const error = new Error('保存失败');
    const save = vi.fn().mockRejectedValueOnce(error).mockResolvedValueOnce(undefined);
    const { getData, result } = renderOperation(save);

    act(() => result.current.handleAdd());
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '张华' } });
    await act(async () => {
      await expect(result.current.generalPopupOperation.handleSubmit()).rejects.toBe(error);
    });

    expect(result.current.drawerVisible).toBe(true);
    expect(screen.getByRole('textbox')).toHaveValue('张华');
    expect(message.success).not.toHaveBeenCalled();
    expect(getData).not.toHaveBeenCalled();

    await act(() => result.current.generalPopupOperation.handleSubmit());
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ name: '张华' }), 'add');
    expect(result.current.drawerVisible).toBe(false);
    expect(getData).toHaveBeenCalledTimes(1);
  });

  it('未提供保存回调时仍可提交合法表单', async () => {
    const { getData, result } = renderOperation();
    act(() => result.current.handleEdit(0));
    await act(() => result.current.generalPopupOperation.handleSubmit());

    expect(result.current.drawerVisible).toBe(false);
    expect(getData).toHaveBeenCalledTimes(1);
  });

  it('删除单条保留其他勾选项，批量删除后清空勾选，两者均保留当前页刷新', async () => {
    const { getData, result } = renderOperation();

    act(() => result.current.rowSelection.onChange?.([0], ROWS, { type: 'single' }));
    expect(result.current.checkedRowKeys).toEqual([0]);

    await act(() => result.current.onDeleted());
    expect(result.current.rowSelection.selectedRowKeys).toEqual([0]);
    expect(getData).toHaveBeenCalledExactlyOnceWith(false);

    await act(() => result.current.onBatchDeleted());
    expect(result.current.checkedRowKeys).toEqual([]);
    expect(result.current.rowSelection.selectedRowKeys).toEqual([]);
    expect(message.success).toHaveBeenCalledTimes(2);
    expect(message.success).toHaveBeenLastCalledWith('common.deleteSuccess');
    expect(getData).toHaveBeenNthCalledWith(2, false);
  });
});
