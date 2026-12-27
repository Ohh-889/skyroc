import { describe, expect, it } from 'vitest';
import { ConfigProvider } from '../src/preset/config-provider';
import { Spinner } from '../src/preset/spinner';
import { render, screen } from './helpers/render';

describe('Spinner', () => {
  it('renders an accessible status with size classes', () => {
    render(
      <Spinner
        className="text-primary"
        size="lg"
      />
    );

    const spinner = screen.getByRole('status', { name: 'Loading' });

    expect(spinner).toHaveAttribute('data-slot', 'spinner');
    expect(spinner).toHaveClass('animate-spin', 'size-5', 'text-primary');
  });

  it('picks up the size from ConfigProvider', () => {
    render(
      <ConfigProvider size="xs">
        <Spinner aria-label="Saving" />
      </ConfigProvider>
    );

    expect(screen.getByRole('status', { name: 'Saving' })).toHaveClass('size-3');
  });

  it('keeps the stroke on currentColor when ConfigProvider injects a theme color', () => {
    render(
      <ConfigProvider theme={{ color: 'default' }}>
        <Spinner />
      </ConfigProvider>
    );

    expect(screen.getByRole('status')).toHaveAttribute('stroke', 'currentColor');
  });
});
