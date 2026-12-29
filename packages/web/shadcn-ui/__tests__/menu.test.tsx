import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Menu } from 'radix-ui/internal';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { MenuContent, MenuOption, MenuRadioGroup } from '../src/components';

const OpenMenu = ({ children }: { children: ReactNode }) => (
  <Menu.Root open>
    <Menu.Anchor />
    <MenuContent aria-label="Menu">{children}</MenuContent>
  </Menu.Root>
);

const RadioDemo = () => {
  const [value, setValue] = useState('name');

  return (
    <OpenMenu>
      <MenuRadioGroup
        items={[
          { label: 'Name', value: 'name' },
          { label: 'Date', value: 'date' }
        ]}
        value={value}
        onValueChange={setValue}
      />
    </OpenMenu>
  );
};

describe('Menu default primitives', () => {
  it('selects radio items inside Menu.Root', () => {
    render(<RadioDemo />);

    const date = screen.getByRole('menuitemradio', { name: 'Date' });
    expect(date.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(date);

    expect(date.getAttribute('aria-checked')).toBe('true');
    expect(date.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('menuitemradio', { name: 'Name' }).getAttribute('aria-checked')).toBe('false');
  });

  it('opens nested submenus inside Menu.Root', async () => {
    const user = userEvent.setup();

    render(
      <OpenMenu>
        <MenuOption
          item={{
            children: [{ children: [{ label: 'Message' }], label: 'More', type: 'sub' }],
            label: 'Share',
            type: 'sub'
          }}
        />
      </OpenMenu>
    );

    expect(screen.queryByText('More')).toBeNull();

    // happy-dom has no layout, so use the keyboard instead of pointer movement between panels.
    // happy-dom 没有布局信息，因此用键盘操作代替在面板间移动指针。
    await user.keyboard('{ArrowDown}{ArrowRight}');
    expect(await screen.findByText('More')).toBeTruthy();

    await user.keyboard('{ArrowRight}');
    expect(await screen.findByText('Message')).toBeTruthy();
  });
});
