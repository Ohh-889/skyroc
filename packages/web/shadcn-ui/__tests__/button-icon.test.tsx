import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ButtonIcon } from '../src/preset/button';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen } from './helpers/render';

vi.mock('@iconify/react', () => ({
  Icon: (props: { icon: string }) => (
    <span
      data-icon={props.icon}
      data-testid="iconify-icon"
    />
  )
}));

describe('ButtonIcon', () => {
  it('renders an icon-only button with accessible label and forwards refs', () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <ButtonIcon
        ref={ref}
        aria-label="Open settings"
        className="custom-icon-button"
        icon="lucide:settings"
      />
    );

    const button = screen.getByRole('button', { name: 'Open settings' });

    expect(ref.current).toBe(button);
    expect(button).toHaveClass('custom-icon-button');
    expect(screen.getByTestId('iconify-icon')).toHaveAttribute('data-icon', 'lucide:settings');
  });

  it('follows size by default and fits the content on request', () => {
    render(
      <>
        <ButtonIcon
          aria-label="fixed"
          size="lg"
        />
        <ButtonIcon
          fitContent
          aria-label="fit"
          size="lg"
        />
      </>
    );

    expect(screen.getByRole('button', { name: 'fixed' })).toHaveClass('h-9', 'w-9');
    expect(screen.getByRole('button', { name: 'fit' })).toHaveClass('h-fit', 'w-fit');
  });

  it('uses the global button config except shape', () => {
    render(
      <ConfigProvider button={{ shape: 'rounded', size: 'xl' }}>
        <ButtonIcon aria-label="configured" />
      </ConfigProvider>
    );

    expect(screen.getByRole('button', { name: 'configured' })).toHaveClass('h-10', 'w-10', 'rounded-md');
  });

  it('renders children instead of the icon fallback when children are provided', () => {
    render(<ButtonIcon icon="lucide:settings">Custom action</ButtonIcon>);

    const button = screen.getByRole('button', { name: 'Custom action' });

    expect(button).toHaveTextContent('Custom action');
    expect(screen.queryByTestId('iconify-icon')).not.toBeInTheDocument();
  });
});
