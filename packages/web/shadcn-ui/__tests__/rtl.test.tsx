import { describe, expect, it } from 'vitest';
import { PaginationFirst, PaginationLast, PaginationNext, PaginationPrevious } from '../src/components/pagination';
import { Switch } from '../src/components/switch';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '../src/components/tabs';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen } from './helpers/render';

describe('RTL support', () => {
  it('passes the ConfigProvider direction to Radix primitives that are not config-aware', () => {
    render(
      <ConfigProvider direction="rtl">
        <TabsRoot defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">A</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Panel A</TabsContent>
        </TabsRoot>
      </ConfigProvider>
    );

    expect(screen.getByRole('tablist').closest('[dir]')).toHaveAttribute('dir', 'rtl');
  });

  it('defaults to ltr without a ConfigProvider', () => {
    render(
      <TabsRoot defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </TabsRoot>
    );

    expect(screen.getByRole('tablist').closest('[dir]')).toHaveAttribute('dir', 'ltr');
  });

  it('moves the switch thumb the other way in RTL', () => {
    render(<Switch defaultChecked />);

    const thumb = screen.getByRole('switch').querySelector('span');

    expect(thumb).toHaveAttribute('data-state', 'checked');
    expect(thumb?.className).toMatch(/rtl:data-\[state=checked\]:-translate-x-/);
  });

  it('flips the pagination arrows in RTL', () => {
    render(
      <>
        <PaginationFirst />
        <PaginationPrevious />
        <PaginationNext />
        <PaginationLast />
      </>
    );

    const icons = screen.getAllByRole('button').map(button => button.querySelector('svg'));

    expect(icons).toHaveLength(4);
    icons.forEach(icon => expect(icon).toHaveClass('rtl:rotate-180'));
  });
});
