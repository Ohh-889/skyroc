import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Divider } from '../src/preset/divider';
import { render, screen } from './helpers/render';

describe('Divider', () => {
  it('renders labeled horizontal dividers with leading and trailing slots', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Divider
        ref={ref}
        align="start"
        border="dashed"
        className="custom-divider-root"
        classNames={{
          label: 'custom-divider-label',
          root: 'configured-divider-root'
        }}
        leading={<span>Before</span>}
        size="lg"
        trailing={<span>After</span>}
      >
        General
      </Divider>
    );

    const separator = screen.getByRole('separator');

    expect(ref.current).toBe(separator);
    expect(separator).toHaveClass('custom-divider-root');
    expect(separator).not.toHaveClass('configured-divider-root');

    const label = screen.getByText('General');

    expect(label).toHaveClass('custom-divider-label');
    expect(label).toContainElement(screen.getByText('Before'));
    expect(label).toContainElement(screen.getByText('After'));
  });

  it('uses configured root classes and supports vertical dividers without labels', () => {
    render(
      <Divider
        aria-label="Vertical divider"
        classNames={{ root: 'configured-divider-root' }}
        orientation="vertical"
      />
    );

    const separator = screen.getByRole('separator', { name: 'Vertical divider' });

    expect(separator).toHaveAttribute('data-orientation', 'vertical');
    expect(separator).toHaveClass('configured-divider-root');
    expect(screen.queryByText('General')).not.toBeInTheDocument();
  });

  it('positions the label along the line in both orientations', () => {
    render(
      <>
        <Divider align="end">Horizontal end</Divider>
        <Divider
          align="end"
          orientation="vertical"
        >
          Vertical end
        </Divider>
      </>
    );

    expect(screen.getByText('Horizontal end')).toHaveClass('top-1/2', 'start-15/16');
    expect(screen.getByText('Vertical end')).toHaveClass('top-7/8', 'left-1/2');
    expect(screen.getByText('Vertical end')).not.toHaveClass('top-1/2');
  });
});
