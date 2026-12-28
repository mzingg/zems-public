import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Table} from './table.tsx';

type Row = {name: string; size: number};

const ROWS: readonly Row[] = [
  {name: 'value', size: 12},
  {name: 'tree', size: 7},
];

function renderTable() {
  return render(
    <Table
      label="Modules"
      caption="Module sizes"
      columns={[
        {key: 'name', header: 'Name', cell: (r: Row) => r.name},
        {key: 'size', header: 'Size', numeric: true, cell: (r: Row) => r.size},
      ]}
      rows={ROWS}
      rowKey={(r) => r.name}
    />
  );
}

describe('Table', () => {
  it('wraps the table in a focusable named region', () => {
    renderTable();
    const region = screen.getByRole('region', {name: 'Modules'});
    expect(region.className).toBe('zm-table-wrap');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(within(region).getByRole('table')).not.toBeNull();
  });

  it('names the table by its caption and gives it the table classes', () => {
    renderTable();
    const table = screen.getByRole('table', {name: 'Module sizes'});
    expect(table.className.split(' ')).toEqual(['zm-table', 'zm-type-ui']);
    expect(table.querySelector('caption')?.className).toBe('zm-type-caption');
  });

  it('renders column headers with scope col and the strong type class', () => {
    renderTable();
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['Name', 'Size']);
    for (const h of headers) {
      expect(h.getAttribute('scope')).toBe('col');
      expect(h.classList.contains('zm-type-ui-strong')).toBe(true);
    }
  });

  it('renders one row per entry with the cell output', () => {
    renderTable();
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((r) => Array.from(r.querySelectorAll('td')).map((td) => td.textContent))).toEqual([
      ['value', '12'],
      ['tree', '7'],
    ]);
  });

  it('marks a numeric column on its header and on every cell of the column', () => {
    const {container} = renderTable();
    const headers = container.querySelectorAll('th');
    expect(headers[0].classList.contains('zm-table__num')).toBe(false);
    expect(headers[1].classList.contains('zm-table__num')).toBe(true);
    const cells = container.querySelectorAll('tbody td');
    expect(Array.from(cells).map((td) => td.classList.contains('zm-table__num'))).toEqual([false, true, false, true]);
  });
});
