'use client';

import { composeEventHandlers, useControllableState } from 'radix-ui/internal';
import type { ComponentRef } from 'react';
import { forwardRef } from 'react';
import PaginationContent from './PaginationContent';
import PaginationEllipsis from './PaginationEllipsis';
import PaginationFirst from './PaginationFirst';
import PaginationItem from './PaginationItem';
import PaginationLast from './PaginationLast';
import PaginationNext from './PaginationNext';
import PaginationPrevious from './PaginationPrevious';
import PaginationRoot from './PaginationRoot';
import { getPageCount, getRange, transform } from './shared';
import type { PaginationItemProps, PaginationProps } from './types';

/** Runs the caller's onClick before paging; preventDefault in it cancels paging */
/** 先执行传入的 onClick 再翻页，在其中调用 preventDefault 可取消翻页 */
function withClick(partProps: Pick<PaginationItemProps, 'onClick'> | undefined, onPage: () => void) {
  return composeEventHandlers(partProps?.onClick, onPage);
}

const PaginationUI = forwardRef<ComponentRef<'nav'>, PaginationProps>((props, ref) => {
  const {
    actionAsSelected = false,
    className,
    classNames,
    contentProps,
    defaultPage = 1,
    disabled,
    ellipsisIcon,
    ellipsisProps,
    firstIcon,
    firstLabel,
    firstProps,
    itemProps,
    itemsPerPage = 10,
    lastIcon,
    lastLabel,
    lastProps,
    nextIcon,
    nextLabel,
    nextProps,
    onPageChange,
    page: pageProp,
    previousIcon,
    previousLabel,
    previousProps,
    shape,
    showEdges = false,
    showFirstLast = true,
    siblingCount = 1,
    size,
    total,
    variant,
    ...rest
  } = props;

  const [pageState, setCurrentPage] = useControllableState({
    caller: 'pagination',
    defaultProp: defaultPage,
    onChange: onPageChange,
    prop: pageProp
  });

  const pageCount = getPageCount(total, itemsPerPage);

  // Keep the page in range, e.g. when total shrinks
  // 保证页码不越界，例如 total 变小时
  const currentPage = Math.min(Math.max(pageState, 1), pageCount);

  // ---------------------------
  // Calculated pages
  // ---------------------------
  const pages = transform(getRange(currentPage, pageCount, siblingCount, showEdges));

  // ---------------------------
  // Common reusable boolean flags
  // ---------------------------
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === pageCount;

  // ---------------------------
  // Events
  // ---------------------------
  const handlePageChange = (page: number) => {
    if (disabled) return;
    if (page < 1 || page > pageCount) return;
    setCurrentPage(page);
  };

  const handleFirst = () => handlePageChange(1);
  const handlePrevious = () => handlePageChange(currentPage - 1);
  const handleNext = () => handlePageChange(currentPage + 1);
  const handleLast = () => handlePageChange(pageCount);

  return (
    <PaginationRoot
      className={className || classNames?.root}
      ref={ref}
      size={size}
      {...rest}
    >
      <PaginationContent
        className={classNames?.list}
        size={size}
        {...contentProps}
      >
        {showFirstLast ? (
          <PaginationFirst
            actionAsSelected={actionAsSelected}
            className={classNames?.navigationButton}
            disabled={disabled || isFirstPage}
            icon={firstIcon}
            label={firstLabel}
            shape={shape}
            size={size}
            variant={variant}
            {...firstProps}
            onClick={withClick(firstProps, handleFirst)}
          />
        ) : null}

        <PaginationPrevious
          actionAsSelected={actionAsSelected}
          className={classNames?.navigationButton}
          disabled={disabled || isFirstPage}
          icon={previousIcon}
          label={previousLabel}
          shape={shape}
          size={size}
          variant={variant}
          {...previousProps}
          onClick={withClick(previousProps, handlePrevious)}
        />

        {pages.map((item, index) => {
          if (item.type === 'ellipsis') {
            return (
              <PaginationEllipsis
                className={classNames?.ellipsis}
                icon={ellipsisIcon}
                key={`ellipsis-${index}`}
                size={size}
                {...ellipsisProps}
              />
            );
          }

          return (
            <PaginationItem
              className={classNames?.button}
              disabled={disabled}
              isActive={currentPage === item.value}
              key={item.value}
              shape={shape}
              size={size}
              value={item.value}
              variant={variant}
              {...itemProps}
              onClick={withClick(itemProps, () => handlePageChange(item.value))}
            />
          );
        })}

        <PaginationNext
          actionAsSelected={actionAsSelected}
          className={classNames?.navigationButton}
          disabled={disabled || isLastPage}
          icon={nextIcon}
          label={nextLabel}
          shape={shape}
          size={size}
          variant={variant}
          {...nextProps}
          onClick={withClick(nextProps, handleNext)}
        />

        {showFirstLast ? (
          <PaginationLast
            actionAsSelected={actionAsSelected}
            className={classNames?.navigationButton}
            disabled={disabled || isLastPage}
            icon={lastIcon}
            label={lastLabel}
            shape={shape}
            size={size}
            variant={variant}
            {...lastProps}
            onClick={withClick(lastProps, handleLast)}
          />
        ) : null}
      </PaginationContent>
    </PaginationRoot>
  );
});

PaginationUI.displayName = 'PaginationUI';

export default PaginationUI;
