import { describe, expect, it, vi } from 'vitest';
import { Combobox } from '../src/preset/combobox';
import { render, screen, setupUser } from './helpers/render';

const items = [
  { label: 'Next.js', value: 'next' },
  { label: 'Remix', value: 'remix' },
  {
    children: [
      { label: 'Astro', value: 'astro' },
      { disabled: true, label: 'Gatsby', value: 'gatsby' }
    ],
    label: 'Static'
  }
];

describe('Combobox', () => {
  it('filters options by label, selects one and clears it when selected again', async () => {
    const user = setupUser();
    const onValueChange = vi.fn();

    render(
      <Combobox
        items={items}
        placeholder="Select framework..."
        onValueChange={onValueChange}
      />
    );

    const trigger = screen.getByRole('combobox');

    expect(trigger).toHaveTextContent('Select framework...');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    await user.type(await screen.findByPlaceholderText('Search...'), 'rem');

    expect(screen.queryByRole('option', { name: /Next\.js/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: /Remix/ }));

    expect(onValueChange).toHaveBeenLastCalledWith('remix');
    expect(trigger).toHaveTextContent('Remix');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: /Remix/ }));

    expect(onValueChange).toHaveBeenLastCalledWith('');
    expect(trigger).toHaveTextContent('Select framework...');
  });

  it('renders groups and keeps disabled options unselectable', async () => {
    const user = setupUser();
    const onValueChange = vi.fn();

    render(
      <Combobox
        defaultValue="astro"
        items={items}
        onValueChange={onValueChange}
      />
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Astro');

    await user.click(screen.getByRole('combobox'));

    expect(await screen.findByText('Static')).toBeInTheDocument();

    const gatsby = screen.getByRole('option', { name: /Gatsby/ });

    expect(gatsby).toHaveAttribute('aria-disabled', 'true');

    await user.click(gatsby);

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
