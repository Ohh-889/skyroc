import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../src/preset/config-provider';
import { Marker, MarkerContent, MarkerIcon, MarkerRoot } from '../src/preset/marker';
import { render, screen, setupUser } from './helpers/render';

describe('Marker', () => {
  it('renders the text with default attributes and no icon', () => {
    const ref = createRef<HTMLDivElement>();

    render(<Marker ref={ref}>Explored 4 files</Marker>);

    const content = screen.getByText('Explored 4 files');

    expect(ref.current).toBe(content.parentElement);
    expect(ref.current).toHaveAttribute('data-slot', 'marker-root');
    expect(ref.current).toHaveAttribute('data-variant', 'default');
    expect(ref.current).toHaveClass('text-sm');
    expect(content).toHaveAttribute('data-slot', 'marker-content');
    expect(ref.current?.querySelector('[data-slot="marker-icon"]')).toBeNull();
  });

  it('announces a status while hiding its icon, and forwards class names and part props', () => {
    render(
      <Marker
        className="custom-root"
        classNames={{ content: 'custom-content', icon: 'custom-icon', root: 'configured-root' }}
        contentProps={{ id: 'marker-text' }}
        icon={<svg data-testid="icon" />}
        role="status"
        size="lg"
        variant="separator"
      >
        Running tests
      </Marker>
    );

    const root = screen.getByRole('status');
    const icon = screen.getByTestId('icon').parentElement;

    expect(root).toHaveAttribute('data-variant', 'separator');
    expect(root).toHaveClass('custom-root', 'text-base');
    expect(root).not.toHaveClass('configured-root');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('custom-icon');
    expect(screen.getByText('Running tests')).toHaveClass('custom-content');
    expect(screen.getByText('Running tests')).toHaveAttribute('id', 'marker-text');
  });

  it('renders the root as a button with asChild', async () => {
    const user = setupUser();
    const handleClick = vi.fn();

    render(
      <MarkerRoot
        asChild
        variant="border"
      >
        <button
          type="button"
          onClick={handleClick}
        >
          <MarkerIcon>
            <svg />
          </MarkerIcon>
          <MarkerContent>Revert this change</MarkerContent>
        </button>
      </MarkerRoot>
    );

    const button = screen.getByRole('button', { name: 'Revert this change' });

    expect(button).toHaveAttribute('data-slot', 'marker-root');
    expect(button).toHaveAttribute('data-variant', 'border');

    await user.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies the global config, letting own props win', () => {
    render(
      <ConfigProvider marker={{ size: 'lg', variant: 'border' }}>
        <Marker>Inherited</Marker>
        <Marker
          size="xs"
          variant="separator"
        >
          Own
        </Marker>
      </ConfigProvider>
    );

    expect(screen.getByText('Inherited').parentElement).toHaveClass('text-base');
    expect(screen.getByText('Inherited').parentElement).toHaveAttribute('data-variant', 'border');
    expect(screen.getByText('Own').parentElement).toHaveClass('text-2xs');
    expect(screen.getByText('Own').parentElement).toHaveAttribute('data-variant', 'separator');
  });
});
