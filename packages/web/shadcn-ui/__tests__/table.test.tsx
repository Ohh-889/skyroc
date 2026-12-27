import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow
} from '../src/preset/table';
import { render, screen } from './helpers/render';

describe('Table', () => {
  it('renders a scrollable native table with sized cells', () => {
    const ref = createRef<HTMLTableElement>();

    render(
      <Table
        classNames={{ container: 'custom-container' }}
        ref={ref}
        size="sm"
      >
        <TableCaption>Recent invoices</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>INV001</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    );

    const table = screen.getByRole('table', { name: 'Recent invoices' });

    expect(ref.current).toBe(table);
    expect(table).toHaveAttribute('data-slot', 'table');
    expect(table).toHaveClass('text-xs', '[&_td]:p-1.5');
    expect(table.parentElement).toHaveAttribute('data-slot', 'table-container');
    expect(table.parentElement).toHaveClass('overflow-x-auto', 'custom-container');
    expect(screen.getByRole('columnheader', { name: 'Invoice' })).toHaveClass('text-start');
    expect(screen.getByRole('cell', { name: 'INV001' }).parentElement).toHaveAttribute('data-slot', 'table-row');
  });
});
