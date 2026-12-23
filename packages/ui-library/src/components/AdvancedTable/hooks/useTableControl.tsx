import type {
  ColumnDef,
  RowSelectionState,
  SortingState,
  OnChangeFn,
  ColumnSizingState,
  PaginationState,
  VisibilityState,
} from '@tanstack/react-table';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';

import { useState, useMemo, useEffect } from 'react';
import { useReactTable, getCoreRowModel, getSortedRowModel, getPaginationRowModel } from '@tanstack/react-table';
import { arrayMove } from '@dnd-kit/sortable';
import { MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';

import type {
  Column,
  ColumnSettings,
  TableData,
  ICellProps,
  IHeaderProps,
  SortingUpdateEvent,
  TTableProps,
} from '../types';

import { useTableColumnSettings } from './useTableColumnSettings';
import { loadTableSettings } from '../loadTableSettings';
import { IndeterminateCheckbox } from '../IndeterminateCheckbox';
import { STORAGE_TYPE, TABLE_NAME_PREFIX } from '../constants';

export function useTableControl<TData>({
  withSelect,
  columns,
  data,
  tableSettings,
  totalCount = 0,
  defaultPageSize = 10,
  defaultPageIndex = 0,
  defaultHiddenColumns = [],
  onSortChange,
  rowSelection: controlledRowSelection,
  onRowSelection,
  onColumnSizing,
  onPaginationChange,
  getRowId,
}: TTableProps<TData>) {
  const shouldPersistToStorage = tableSettings?.persistColumnSettings === STORAGE_TYPE.LOCAL;
  const shouldEmitExternal = tableSettings?.persistColumnSettings === STORAGE_TYPE.EXTERNAL;
  const tableName = `${TABLE_NAME_PREFIX}-${tableSettings?.tableName}`;
  const savedSettings =
    shouldPersistToStorage && tableName
      ? loadTableSettings(tableName)
      : { columnVisibility: {}, columnSizing: {}, columnOrder: [] };

  const [activeId, setActiveId] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>({});
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(savedSettings.columnSizing ?? {});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    ...defaultHiddenColumns.reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {} as VisibilityState),
    ...savedSettings.columnVisibility,
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: defaultPageIndex,
    pageSize: defaultPageSize,
  });

  const isControlledSelection = controlledRowSelection !== undefined;
  const rowSelection = isControlledSelection ? controlledRowSelection : internalRowSelection;

  const memoizedColumns = useMemo(() => {
    const columnsList: Column<TData>[] = [...columns].map((col: Column<TData>) => {
      if (col.id === 'actions') {
        return {
          ...col,
          enableColumnDragging: false,
          enableSorting: false,
          enableResizing: false,
          enableHiding: false,
        };
      }
      return col;
    });

    if (withSelect) {
      columnsList.unshift({
        id: 'select',
        enableHiding: false,
        enableColumnDragging: false,
        enablePinning: true,
        header: ({ table }: IHeaderProps<TData>) => (
          <IndeterminateCheckbox
            checked={table.getIsAllRowsSelected()}
            disabled={!table.getCoreRowModel().flatRows.some(row => row.getCanSelect())}
            indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }: ICellProps<TData>) => (
          <IndeterminateCheckbox
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            indeterminate={row.getIsSomeSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      });
    }
    return columnsList;
  }, [columns]);

  const getColumnOrder = () => {
    const memoizedColumnIds = new Set(memoizedColumns.map(col => col.id as string));
    if (
      savedSettings.columnOrder?.length &&
      savedSettings.columnOrder.every(id => memoizedColumnIds.has(id)) &&
      savedSettings.columnOrder.length === memoizedColumns.length
    ) {
      return savedSettings.columnOrder;
    } else {
      localStorage.removeItem(tableName);
      return Array.from(memoizedColumnIds);
    }
  };

  const [columnOrder, setColumnOrder] = useState<string[]>(getColumnOrder());

  const reorderedColumns = columnOrder.map(columnId =>
    memoizedColumns.find(col => col.id === columnId)
  ) as ColumnDef<TData>[];

  const handleSortingChange: OnChangeFn<SortingState> = updaterOrValue => {
    const newSorting = typeof updaterOrValue === 'function' ? updaterOrValue(sorting) : updaterOrValue;

    setSorting(newSorting);

    const sortingEvent: SortingUpdateEvent = {
      column: newSorting[0]?.id ?? '',
      direction: newSorting[0]?.desc ? 'desc' : newSorting[0]?.id ? 'asc' : false,
      timestamp: Date.now(),
    };
    onSortChange?.(sortingEvent);
  };

  const handleRowSelect: OnChangeFn<RowSelectionState> = updaterOrValue => {
    const newSelectionRow = typeof updaterOrValue === 'function' ? updaterOrValue(rowSelection) : updaterOrValue;

    if (!isControlledSelection) {
      setInternalRowSelection(newSelectionRow);
    }
    onRowSelection?.(newSelectionRow);
  };

  const handleColumnSizingChange: OnChangeFn<ColumnSizingState> = updaterOrValue => {
    const newColumnSizing = typeof updaterOrValue === 'function' ? updaterOrValue(columnSizing) : updaterOrValue;

    setColumnSizing(newColumnSizing);
    onColumnSizing?.(newColumnSizing);
  };

  const handlePaginationChange: OnChangeFn<PaginationState> = updaterOrValue => {
    const newPagination = typeof updaterOrValue === 'function' ? updaterOrValue(pagination) : updaterOrValue;

    setPagination(newPagination);
    onPaginationChange?.(newPagination);
  };

  const hiddenColumns = defaultHiddenColumns?.reduce((acc: VisibilityState, key: string) => {
    acc[key] = false;
    return acc;
  }, {});

  const table = useReactTable({
    data,
    columns: reorderedColumns,
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    getRowId,
    state: {
      sorting,
      pagination,
      columnOrder,
      columnSizing,
      rowSelection,
      columnVisibility: {
        ...hiddenColumns,
        ...columnVisibility,
      },
      columnPinning: {
        left: ['select'],
        right: ['actions'],
      },
    },
    defaultColumn: {
      minSize: 200,
      size: 150,
      maxSize: 400,
    },
    onPaginationChange: handlePaginationChange,
    onColumnSizingChange: handleColumnSizingChange,
    onSortingChange: handleSortingChange,
    onRowSelectionChange: handleRowSelect,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    columnResizeMode: 'onChange',
    manualSorting: !!onSortChange,
    manualPagination: !!onPaginationChange,
    enableRowSelection: row => (row.original as TableData)?.enableRowSelection !== false,
    enableColumnResizing: true,
  });

  useTableColumnSettings(table, tableName, shouldPersistToStorage, tableSettings?.tableName);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    document.body.classList.add('select-none');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = columnOrder.indexOf(active.id as string);
      const newIndex = columnOrder.indexOf(over.id as string);
      const oldColumn = reorderedColumns[newIndex] as Column<TData>;
      if (oldColumn?.enableColumnDragging === false) {
        return;
      }
      const newColumnOrder = arrayMove(columnOrder, oldIndex, newIndex);
      setColumnOrder(newColumnOrder);
    }

    setActiveId(null);
    document.body.classList.remove('select-none');
  };

  const handleDragCancel = () => {
    setActiveId(null);
    document.body.classList.remove('select-none');
  };

  const activeHeader = activeId ? table.getHeaderGroups()[0].headers.find(header => header.id === activeId) : null;

  useEffect(() => {
    const settings: ColumnSettings = {
      columnVisibility,
      columnOrder,
      columnSizing,
    };

    if (shouldPersistToStorage && tableSettings.tableName) {
      const serialized = JSON.stringify(settings);
      localStorage.setItem(tableName, serialized);
    }

    if (shouldEmitExternal) {
      tableSettings?.onColumnSettingsChange?.(settings);
    }
  }, [columnVisibility, columnOrder, columnSizing]);

  return {
    table,
    activeHeader,
    sensors,
    memoizedColumns,
    handleDragCancel,
    handleDragEnd,
    handleDragStart,
  };
}
