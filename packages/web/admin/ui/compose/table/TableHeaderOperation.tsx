import { Button, Popconfirm, Popover, Space, Upload } from 'antd';
import type { SpaceProps } from 'antd';
import classNames from 'clsx';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { SvgIcon } from '../components';

import DragContent from './DragContent';
import type { TableColumnCheck } from './types';

interface TableHeaderOperationProps {
  /** Called when Add is clicked. 添加按钮点击事件 */
  add?: () => Promise<void> | void;
  /** Add button label. Defaults to common.add. 添加按钮文案，默认使用 common.add */
  addText?: string;
  /** Bulk delete label. Defaults to common.batchDelete. 批量删除按钮文案，默认使用 common.batchDelete */
  batchDeleteText?: string;
  /** Custom actions that replace the default add and bulk delete buttons. 自定义操作按钮（会替换默认的添加和批量删除按钮） */
  children?: ReactNode;
  /** Table column settings. 表格列配置 */
  columns: TableColumnCheck[];
  /** Column settings label. Defaults to common.columnSetting. 列设置按钮文案，默认使用 common.columnSetting */
  columnSettingText?: string;
  /** Whether to disable the delete button. 是否禁用删除按钮 */
  disabledDelete?: boolean;
  /** Called when the template download button is clicked. 下载导入模板点击事件 */
  downloadTemplate?: () => Promise<void> | void;
  /** Called when Export is clicked. 导出按钮点击事件 */
  exportData?: () => Promise<void> | void;
  /** Whether an export is in progress. 导出按钮加载状态 */
  exportLoading?: boolean;
  /** Export button label. 导出按钮文案 */
  exportText?: string;
  /** Called when a file is selected for import. 导入文件选择事件 */
  importData?: (file: File) => Promise<void> | void;
  /** Whether an import is in progress. 导入按钮加载状态 */
  importLoading?: boolean;
  /** Import button label. 导入按钮文案 */
  importText?: string;
  /** Alignment of items in Space. Space 组件的对齐方式 */
  itemAlign?: SpaceProps['align'];
  /** Whether loading is in progress. The refresh icon spins while loading. 加载状态（刷新按钮图标会旋转） */
  loading?: boolean;
  /** Called when the bulk delete button is clicked. 批量删除按钮点击事件 */
  onDelete?: () => Promise<void> | void;
  /** Content before all actions. 前缀内容（显示在最前面） */
  prefix?: ReactNode;
  /** Called when Refresh is clicked. 刷新按钮点击事件 */
  refresh: () => Promise<void> | void;
  /** Refresh button label. Defaults to common.refresh. 刷新按钮文案，默认使用 common.refresh */
  refreshText?: string;
  /** Callback for updating column settings. 更新列配置的回调 */
  setColumnChecks: (checks: TableColumnCheck[]) => void;
  /** Content after all actions. 后缀内容（显示在最后面） */
  suffix?: ReactNode;
  /** Whether the template is downloading. 下载模板按钮加载状态 */
  templateLoading?: boolean;
  /** Template download button label. 下载模板按钮文案 */
  templateText?: string;
}

/**
 * Table toolbar with add, bulk delete, refresh, column visibility, and drag-and-drop reordering controls.
 *
 * 表格头部操作栏组件
 *
 * 提供常用的表格操作功能： - 添加按钮 - 批量删除按钮 - 刷新按钮 - 列设置（显示/隐藏、拖拽排序）
 *
 * @example
 *   ```tsx
 *   <TableHeaderOperation
 *     columns={columnChecks}
 *     setColumnChecks={setColumnChecks}
 *     add={handleAdd}
 *     onDelete={handleBatchDelete}
 *     disabledDelete={checkedRowKeys.length === 0}
 *     refresh={getData}
 *     loading={loading}
 *   />;
 *   ```;
 */
const TableHeaderOperation = (props: TableHeaderOperationProps) => {
  const {
    add,
    addText,
    batchDeleteText,
    children,
    columns,
    columnSettingText,
    disabledDelete = false,
    downloadTemplate,
    exportData,
    exportLoading = false,
    exportText = '导出数据',
    importData,
    importLoading = false,
    importText = '导入数据',
    itemAlign,
    loading = false,
    onDelete,
    prefix,
    refresh,
    refreshText,
    setColumnChecks,
    suffix,
    templateLoading = false,
    templateText = '下载模板'
  } = props;

  const { t } = useTranslation();

  return (
    <Space
      wrap
      align={itemAlign}
      className="lt-sm:w-200px"
    >
      {prefix}

      {children || (
        <>
          {add && (
            <Button
              ghost
              icon={
                <SvgIcon
                  className="text-icon"
                  icon="ic:round-plus"
                />
              }
              size="small"
              type="primary"
              onClick={add}
            >
              {addText ?? t('common.add')}
            </Button>
          )}

          {onDelete && (
            <Popconfirm
              title={t('common.confirmDelete')}
              onConfirm={onDelete}
            >
              <Button
                danger
                ghost
                disabled={disabledDelete}
                icon={
                  <SvgIcon
                    className="text-icon"
                    icon="ic:round-delete"
                  />
                }
                size="small"
              >
                {batchDeleteText ?? t('common.batchDelete')}
              </Button>
            </Popconfirm>
          )}
        </>
      )}

      {importData && (
        <Upload
          accept=".xlsx,.xls"
          beforeUpload={file => {
            Promise.resolve(importData(file)).catch(() => undefined);
            return false;
          }}
          maxCount={1}
          showUploadList={false}
        >
          <Button
            disabled={importLoading}
            icon={<SvgIcon icon="mdi:upload" />}
            loading={importLoading}
            size="small"
          >
            {importText}
          </Button>
        </Upload>
      )}

      {exportData && (
        <Button
          icon={<SvgIcon icon="mdi:download" />}
          loading={exportLoading}
          size="small"
          onClick={exportData}
        >
          {exportText}
        </Button>
      )}

      {downloadTemplate && (
        <Button
          icon={<SvgIcon icon="mdi:file-download-outline" />}
          loading={templateLoading}
          size="small"
          onClick={downloadTemplate}
        >
          {templateText}
        </Button>
      )}

      <Button
        size="small"
        icon={
          <SvgIcon
            className={classNames('text-icon', {
              'animate-spin': loading
            })}
            icon="mdi:refresh"
          />
        }
        onClick={refresh}
      >
        {refreshText ?? t('common.refresh')}
      </Button>

      <Popover
        placement="bottomRight"
        trigger="click"
        content={
          <DragContent
            columns={columns}
            setColumnChecks={setColumnChecks}
          />
        }
      >
        <Button
          icon={<SvgIcon icon="ant-design:setting-outlined" />}
          size="small"
        >
          {columnSettingText ?? t('common.columnSetting')}
        </Button>
      </Popover>

      {suffix}
    </Space>
  );
};

export default TableHeaderOperation;
