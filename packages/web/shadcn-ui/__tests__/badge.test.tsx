import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Badge } from '../src/preset/badge';
import { render, screen } from './helpers/render';

describe('Badge', () => {
  it('renders children and visible badge content with slot class names', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Badge
        ref={ref}
        className="custom-badge-root"
        classNames={{ content: 'custom-badge-content', root: 'configured-root' }}
        color="success"
        content="3"
        data-testid="badge-root"
        position="top-right"
        size="sm"
      >
        <button type="button">Inbox</button>
      </Badge>
    );

    const root = screen.getByTestId('badge-root');
    const content = screen.getByText('3');

    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute('data-slot', 'badge-root');
    expect(root).toHaveClass('custom-badge-root');
    expect(root).not.toHaveClass('configured-root');
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeInTheDocument();
    expect(content).toHaveAttribute('data-slot', 'badge-content');
    expect(content).toHaveClass('custom-badge-content');
  });

  it('uses configured root class names and hides badge content when closed', () => {
    render(
      <Badge
        classNames={{ root: 'configured-root' }}
        content="9"
        data-testid="badge-root"
        open={false}
      >
        Notifications
      </Badge>
    );

    const root = screen.getByTestId('badge-root');

    expect(root).toHaveClass('configured-root');
    expect(root).toHaveTextContent('Notifications');
    expect(screen.queryByText('9')).not.toBeInTheDocument();
    expect(root.querySelector('[data-slot="badge-content"]')).not.toBeInTheDocument();
  });

  it('fits the target by default and can be stretched', () => {
    render(
      <>
        <Badge data-testid="fit">Inbox</Badge>
        <Badge
          className="w-full"
          data-testid="full"
        >
          Inbox
        </Badge>
      </>
    );

    expect(screen.getByTestId('fit')).toHaveClass('w-fit');
    expect(screen.getByTestId('full')).toHaveClass('w-full');
    expect(screen.getByTestId('full')).not.toHaveClass('w-fit');
  });

  it.each([
    ['top-right', 'end-0', 'rtl:-translate-x-1/2'],
    ['bottom-right', 'end-0', 'rtl:-translate-x-1/2'],
    ['top-left', 'start-0', 'rtl:translate-x-1/2'],
    ['bottom-left', 'start-0', 'rtl:translate-x-1/2']
  ] as const)('mirrors %s in right-to-left layouts', (position, inset, translate) => {
    render(
      <Badge
        content="3"
        position={position}
      />
    );

    expect(screen.getByText('3')).toHaveClass(inset, translate);
  });
});
