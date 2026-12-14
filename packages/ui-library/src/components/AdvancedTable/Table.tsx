import type { CSSProperties, MouseEvent } from 'react';
import type { Column, Row, ColumnDef } from '@tanstack/react-table';

import Skeleton from 'react-loading-skeleton';
import { Fragment, useEffect, useState, useCallback, useMemo } from 'react';
import classnames from 'classnames';
import { flexRender } from '@tanstack/react-table';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';

import type { TableData, TTableProps, ExpandColumnProps } from './types';

import { useTableControl } from './hooks/useTableControl';
import { ColumnHeader } from './ColumnHeader';
import { Text } from '../Text';
import { IconChevronUp } from '../SVGIcons/IconChevronUp';
import { IconChevronDown } from '../SVGIcons/IconChevronDown';
import { Empty } from '../Empty';
import { Button } from '../Button';

import 'react-loading-skeleton/dist/skeleton.css';

enum ColumnId {
  Select = 'select',
  Actions = 'actions',
  Expand = 'expand',
}

const ExpandColumn = <TData,>({ row, expandedRows, onToggle }: ExpandColumnProps<TData>) => {
  const hasSubRows = (row.original as TableData)?.subRows && (row.original as TableData)?.subRows?.length > 0;
  if (!hasSubRows) return null;

  return (
    <Button
      type="tertiary"
      size="medium"
      className="advanced-table__expand-button"
      iconProps={{
        Component: expandedRows.has(row.id) ? IconChevronUp : IconChevronDown,
      }}
      onClick={e => {
        e.stopPropagation();
        onToggle(row.id);
      }}
    />
  );
};

export function Table<TData>({
  data,
  columns,
  isLoading,
  hasError,
  isActionsVisible = false,
  totalCount = 0,
  emptyTitle,
  emptySubTitle,
  emptyButtonProps,
  emptyIllustration,
  withSelect = false,
  withBorder = true,
  defaultPageIndex,
  defaultPageSize,
  defaultHiddenColumns,
  collapsibleRows = false,
  renderExpandedContent,
  renderHeader,
  renderFooter,
  onSortChange,
  onRowClick,
  onRowDoubleClick,
  tableSettings,
  rowSelection,
  onRowSelection,
  onColumnSizing,
  onPaginationChange,
  rowEventsProps,
  activeRowId,
  getRowId,
  getRowUrl,
  resetExpandedOnPageChange = true,
  rowClassName,
}: TTableProps<TData>) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const handleToggleRow = useCallback((rowId: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(rowId)) {
        next.delete(rowId);
      } else {
        next.add(rowId);
      }
      return next;
    });
  }, []);

  const expandColumn: ColumnDef<TData> = useMemo(
    () => ({
      id: ColumnId.Expand,
      accessorKey: 'expand',
      header: () => <span style={{ display: 'none' }}>Expand</span>,
      enableSorting: false,
      size: 50,
      minSize: 50,
      maxSize: 50,
      cell: ({ row }) => <ExpandColumn row={row} expandedRows={expandedRows} onToggle={handleToggleRow} />,
      meta: {
        enableHiding: false,
        enableColumnDragging: false,
        enablePinning: true,
        enableResizing: false,
        headerVisible: false,
        enableSorting: false,
      },
    }),
    [expandedRows, handleToggleRow]
  );

  const { table, sensors, handleDragStart, handleDragEnd, handleDragCancel, activeHeader } = useTableControl({
    data,
    tableSettings,
    columns: collapsibleRows ? [expandColumn, ...columns] : columns,
    withSelect,
    totalCount,
    defaultPageIndex,
    defaultPageSize,
    defaultHiddenColumns,
    rowSelection,
    onRowSelection,
    onSortChange,
    onColumnSizing,
    onPaginationChange,
    getRowId,
  });

  const header = renderHeader?.(table);
  const footer = renderFooter?.(table);

  const getCommonPinningStyles = (column: Column<TData>): CSSProperties => {
    const isPinned = column.getIsPinned();

    return {
      left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
      right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
      position: isPinned ? 'sticky' : 'relative',
      backgroundColor: isPinned ? 'white' : undefined,
      minWidth: column.getSize(),
      maxWidth: column.columnDef.maxSize,
      zIndex: isPinned ? 1 : 0,
    };
  };

  const isRowActionColumn = (column: Column<TData>) => column.id === ColumnId.Actions || column.id === ColumnId.Select;

  const handleRowClick = (column: Column<TData>, row: Row<TData>) => {
    if (!isRowActionColumn(column) && onRowClick) {
      onRowClick(row);
    }
  };

  const handleRowDoubleClick = (column: Column<TData>, row: Row<TData>) => {
    if (!isRowActionColumn(column) && onRowDoubleClick) {
      onRowDoubleClick(row);
    }
  };

  const isRowLinkColumn = (column: Column<TData>) => !isRowActionColumn(column) && column.id !== ColumnId.Expand;

  const firstRowLinkColumnId = table.getVisibleLeafColumns().find(isRowLinkColumn)?.id;

  const handleRowLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      event.stopPropagation();
    } else if (onRowClick) {
      event.preventDefault();
    }
  };

  const tableStyle = useMemo(
    () => ({
      minWidth: data?.length ? table.getCenterTotalSize() : undefined,
    }),
    [data?.length, table]
  );

  const skeletonRowSize = useMemo(() => {
    return Array.from({ length: table.getState().pagination.pageSize });
  }, [table.getState().pagination.pageSize]);

  useEffect(() => {
    if (resetExpandedOnPageChange) {
      setExpandedRows(new Set());
    }
  }, [table.getState().pagination.pageIndex, resetExpandedOnPageChange]);

  return (
    <div
      className={classnames('advanced-table', {
        'with-border': withBorder,
      })}
    >
      {header}
      <div className="advanced-table__inner scrollbar scrollbar--horizontal scrollbar--vertical">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div>
            <table style={tableStyle}>
              {!isLoading && (!data?.length || hasError) ? (
                <Empty
                  mainMessage={emptyTitle}
                  paragraphMessage={emptySubTitle}
                  illustration={emptyIllustration}
                  buttonProps={emptyButtonProps}
                />
              ) : (
                <>
                  <thead className="advanced-table__thead">
                    {table.getHeaderGroups().map(headerGroup => (
                      <tr key={headerGroup.id}>
                        <SortableContext
                          items={headerGroup.headers.map(header => header.id)}
                          strategy={horizontalListSortingStrategy}
                        >
                          {headerGroup.headers.map(header => {
                            if (header.id === ColumnId.Actions && !isActionsVisible) return null;
                            return (
                              <ColumnHeader
                                pinnedStyles={{ ...getCommonPinningStyles(header.column) }}
                                key={header.id}
                                header={header}
                              />
                            );
                          })}
                        </SortableContext>
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {isLoading
                      ? skeletonRowSize.map((_, i) => (
                          <tr key={`skeleton-row-${i}`}>
                            {table.getVisibleFlatColumns().map(column => (
                              <td
                                className={classnames({
                                  'with-checkbox': column.id === ColumnId.Select,
                                  'pinned-cell': column.getIsPinned(),
                                  'action-column': column.id === ColumnId.Actions && !isActionsVisible,
                                })}
                                key={column.id}
                                style={{ ...getCommonPinningStyles(column) }}
                              >
                                <Skeleton />
                              </td>
                            ))}
                          </tr>
                        ))
                      : table.getRowModel().rows.map(row => (
                          <Fragment key={row.id}>
                            <tr
                              {...rowEventsProps}
                              className={classnames(rowClassName?.(row), {
                                selected: row.getIsSelected(),
                                active: row.id == activeRowId,
                              })}
                            >
                              {row.getVisibleCells().map(cell => (
                                <td
                                  className={classnames({
                                    'with-checkbox': cell.column.id === ColumnId.Select,
                                    'pinned-cell': cell.column.getIsPinned(),
                                    'action-column': cell.column.id === ColumnId.Actions && !isActionsVisible,
                                    'expand-column': cell.column.id === ColumnId.Expand,
                                  })}
                                  id={cell.id}
                                  key={cell.id}
                                  onClick={() => handleRowClick(cell.column, row)}
                                  onDoubleClick={() => handleRowDoubleClick(cell.column, row)}
                                  style={{ ...getCommonPinningStyles(cell.column) }}
                                >
                                  {cell.column.id === ColumnId.Actions && !isActionsVisible ? (
                                    <div className="actions-list__right">
                                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </div>
                                  ) : getRowUrl && isRowLinkColumn(cell.column) ? (
                                    <a
                                      className="advanced-table__row-link"
                                      href={getRowUrl(row.original)}
                                      tabIndex={cell.column.id === firstRowLinkColumnId ? undefined : -1}
                                      onClick={handleRowLinkClick}
                                    >
                                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </a>
                                  ) : (
                                    flexRender(cell.column.columnDef.cell, cell.getContext())
                                  )}
                                </td>
                              ))}
                            </tr>
                            {collapsibleRows && expandedRows.has(row.id) && renderExpandedContent && (
                              <tr className="advanced-table__expanded-row">
                                <td colSpan={row.getVisibleCells().length}>{renderExpandedContent(row)}</td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                  </tbody>
                </>
              )}
            </table>
          </div>
          <DragOverlay dropAnimation={null}>
            {activeHeader && (
              <table style={{ width: activeHeader.getSize() }}>
                <thead>
                  <tr>
                    <th className="draggable-col" style={{ width: activeHeader.getSize() }}>
                      <Text weight={'bold'}>
                        {flexRender(activeHeader.column.columnDef.header, activeHeader.getContext())}
                      </Text>
                    </th>
                  </tr>
                </thead>
              </table>
            )}
          </DragOverlay>
        </DndContext>
      </div>
      {!!data.length && !hasError && footer}
    </div>
  );
}
