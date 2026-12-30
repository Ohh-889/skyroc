import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ToggleGroup } from '../src/components/toggle-group';
import { render, screen, setupUser } from './helpers/render';

describe('ToggleGroup', () => {
  it('renders item data, custom item render output and emits multiple values', async () => {
    const user = setupUser();
    const onValueChange = vi.fn();

    render(
      <ToggleGroup
        className="custom-toggle-group"
        classNames={{
          root: 'custom-toggle-group-root',
          item: 'custom-toggle-group-item'
        }}
        defaultValue={['bold']}
        items={[
          { label: 'Bold', value: 'bold' },
          { label: 'Italic', value: 'italic' },
          { disabled: true, label: 'Underline', value: 'underline' }
        ]}
        size="sm"
        type="multiple"
        variant="outline"
        itemRender={item => <span>Format {item.label}</span>}
        onValueChange={onValueChange}
      />
    );

    // Radix 新版 multiple 模式的 role 为 toolbar（single 为 radiogroup）
    const root = screen.getByRole('toolbar');
    const bold = screen.getByRole('button', { name: 'Format Bold' });
    const italic = screen.getByRole('button', { name: 'Format Italic' });
    const underline = screen.getByRole('button', { name: 'Format Underline' });

    expect(root).toHaveAttribute('data-slot', 'toggle-group');
    expect(root).toHaveAttribute('data-size', 'sm');
    expect(root).toHaveClass('custom-toggle-group-root', 'custom-toggle-group', 'gap-1.75');
    expect(bold).toHaveAttribute('data-slot', 'toggle-group-item');
    expect(bold).toHaveAttribute('data-state', 'on');
    expect(bold).toHaveClass('custom-toggle-group-item', 'h-7', 'px-2', 'border');
    expect(underline).toBeDisabled();

    await user.click(italic);

    expect(onValueChange).toHaveBeenCalledWith(['bold', 'italic']);
    expect(italic).toHaveAttribute('data-state', 'on');
  });

  it('supports single selection, refs and per-item class names', async () => {
    const user = setupUser();
    const ref = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();
    const onValueChange = vi.fn();

    render(
      <ToggleGroup
        ref={ref}
        items={[
          { className: 'left-align-toggle', label: 'Left', ref: itemRef, value: 'left' },
          { label: 'Center', value: 'center' }
        ]}
        type="single"
        onValueChange={onValueChange}
      />
    );

    const left = screen.getByRole('radio', { name: 'Left' });
    const center = screen.getByRole('radio', { name: 'Center' });

    expect(ref.current).toBe(screen.getByRole('radiogroup'));
    expect(itemRef.current).toBe(left);
    expect(left).toHaveClass('left-align-toggle');

    await user.click(center);

    expect(onValueChange).toHaveBeenCalledWith('center');
    expect(center).toHaveAttribute('data-state', 'on');
  });
});
