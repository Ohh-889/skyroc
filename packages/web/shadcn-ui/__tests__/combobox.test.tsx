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

  it('renders the list in a portal outside the parent container', async () => {
    const user = setupUser();

    const { container } = render(<Combobox items={items} />);

    await user.click(screen.getByRole('combobox'));

    const input = await screen.findByPlaceholderText('Search...');

    expect(container).not.toContainElement(input);
  });

  it('marks the trigger as pointer focused only after a pointer selection', async () => {
    const user = setupUser();

    render(<Combobox items={items} />);

    const trigger = screen.getByRole('combobox');

    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: /Remix/ }));

    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('data-pointer-focus');

    await user.keyboard('{Enter}');
    await user.type(await screen.findByPlaceholderText('Search...'), 'next{Enter}');

    expect(trigger).toHaveTextContent('Next.js');
    expect(trigger).toHaveFocus();
    expect(trigger).not.toHaveAttribute('data-pointer-focus');
  });
});
