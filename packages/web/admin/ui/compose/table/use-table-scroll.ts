import { useSize } from 'ahooks';
import { useRef } from 'react';

/**
 * Calculate the width and height of the table's scrollable area automatically.
 *
 * 表格滚动配置Hook
 *
 * 自动计算表格滚动区域的宽度和高度
 *
 * @param scrollX - Minimum table width, defaulting to 702. / 表格最小宽度，默认702
 * @returns Scroll settings and container ref. / 滚动配置和容器ref
 */
export function useTableScroll(scrollX: number = 702) {
  const tableWrapperRef = useRef<HTMLDivElement>(null);

  const size = useSize(tableWrapperRef);

  /** Get the vertical scroll height. 获取表格滚动的Y轴高度 */
  function getTableScrollY() {
    const height = size?.height;

    if (!height) return undefined;

    // Subtract the height of the header, pagination, and other controls. 减去表格头部、分页等组件的高度
    return height - 160;
  }

  const scrollConfig = {
    x: scrollX,
    y: getTableScrollY()
  };

  return {
    scrollConfig,
    tableWrapperRef
  };
}

/**
 * Calculate the total width of all columns.
 *
 * 计算表格列的总宽度
 *
 * @param columns - Column definitions. / 表格列配置
 * @param minWidth - Minimum column width, defaulting to 120. / 列的最小宽度，默认120
 * @returns Total width. / 总宽度
 */
export function getTableScrollX(columns: any[], minWidth: number = 120): number {
  return columns.reduce((acc, column) => {
    return acc + Number(column.width ?? column.minWidth ?? minWidth);
  }, 0);
}
