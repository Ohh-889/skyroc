import { fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Layout, LayoutTrigger } from '../src/preset/layout';
import { render, screen } from './helpers/render';

interface ControlledLayoutProps {
  /** Receives each open change. */
  onOpenChange: (open: boolean) => void;
}

const ControlledLayout = (props: ControlledLayoutProps) => {
  const { onOpenChange } = props;

  const [open, setOpen] = useState(false);

  return (
    <Layout
      header={<LayoutTrigger aria-label="Toggle sidebar" />}
      open={open}
      sidebar={({ collapsed }) => <span>{collapsed ? 'Collapsed' : 'Expanded'}</span>}
      onOpenChange={value => {
        setOpen(value);
        onOpenChange(value);
      }}
    />
  );
};

describe('Layout', () => {
  it('calls onOpenChange once per toggle when uncontrolled', () => {
    const onOpenChange = vi.fn();

    render(
      <Layout
        header={<LayoutTrigger aria-label="Toggle sidebar" />}
        sidebar={({ collapsed }) => <span>{collapsed ? 'Collapsed' : 'Expanded'}</span>}
        onOpenChange={onOpenChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(screen.getByText('Expanded')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(screen.getByText('Collapsed')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('calls onOpenChange once per toggle when controlled', () => {
    const onOpenChange = vi.fn();

    render(<ControlledLayout onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(screen.getByText('Expanded')).toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });
});
