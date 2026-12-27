import { describe, expect, it, vi } from 'vitest';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea
} from '../src/preset/input-group';
import { render, screen, setupUser } from './helpers/render';

describe('InputGroup', () => {
  it('combines an input with inline addons and focuses the input from addon clicks', async () => {
    const user = setupUser();
    const onSearch = vi.fn();

    render(
      <InputGroup
        aria-label="Search group"
        size="lg"
      >
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onSearch}>Search</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    );

    const group = screen.getByRole('group', { name: 'Search group' });
    const input = screen.getByPlaceholderText('Search...');

    expect(group).toHaveAttribute('data-slot', 'input-group');
    expect(group).toHaveClass('min-h-9', 'text-base');
    expect(input).toHaveAttribute('data-slot', 'input-group-control');

    await user.click(screen.getByText('https://'));

    expect(input).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute('type', 'button');
  });

  it('places block addons on their own row around a textarea', () => {
    render(
      <InputGroup>
        <InputGroupTextarea placeholder="Ask anything..." />
        <InputGroupAddon align="block-end">
          <InputGroupText>0 / 280</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    );

    const addon = screen.getByText('0 / 280').parentElement;

    expect(addon).toHaveAttribute('data-align', 'block-end');
    expect(addon).toHaveClass('order-last', 'basis-full');
    expect(screen.getByPlaceholderText('Ask anything...')).toHaveClass('resize-none');
  });
});
