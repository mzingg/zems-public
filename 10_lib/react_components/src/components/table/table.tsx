import type {ReactNode} from 'react';
import {classNames} from '../class-names.ts';

export type TableColumn<R> = {key: string; header: ReactNode; numeric?: boolean; cell: (row: R) => ReactNode};
export type TableProps<R> = {
  label: string;
  caption: ReactNode;
  columns: readonly TableColumn<R>[];
  rows: readonly R[];
  rowKey: (row: R) => string;
};

export function Table<R>({label, caption, columns, rows, rowKey}: TableProps<R>) {
  return (
    <div className="zm-table-wrap" role="region" aria-label={label} tabIndex={0}>
      <table className="zm-table zm-type-ui">
        <caption className="zm-type-caption">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={classNames('zm-type-ui-strong', column.numeric && 'zm-table__num')}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.numeric ? 'zm-table__num' : undefined}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
