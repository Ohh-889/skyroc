import { describe, expect, it, vi } from 'vitest';
import { TabsList, TabsRoot, TabsTrigger } from '../src/components/tabs';
import { ConfigProvider } from '../src/preset/config-provider';
import { Tabs } from '../src/preset/tabs';
import { render, screen, setupUser } from './helpers/render';

describe('Tabs', () => {
  it('renders data-driven tabs with slot class names, indicators and interaction callbacks', async () => {
    const user = setupUser();
    const onValueChange = vi.fn();

    render(
      <Tabs
        className="custom-tabs-root"
        classNames={{
          content: 'custom-tabs-content',
          indicator: 'custom-tabs-indicator',
          indicatorRoot: 'custom-tabs-indicator-root',
          list: 'custom-tabs-list',
          trigger: 'custom-tabs-trigger'
        }}
        defaultValue="account"
        items={[
          {
            children: 'Account panel',
            label: 'Account',
            value: 'account'
          },
          {
            children: 'Security panel',
            label: 'Security',
            value: 'security'
          },
          {
            children: 'Disabled panel',
            disabled: true,
            label: 'Disabled',
            value: 'disabled'
          }
        ]}
        size="lg"
        type="line"
        onValueChange={onValueChange}
      />
    );

    const tablist = screen.getByRole('tablist');
    const accountTab = screen.getByRole('tab', { name: 'Account' });
    const securityTab = screen.getByRole('tab', { name: 'Security' });
    const disabledTab = screen.getByRole('tab', { name: 'Disabled' });

    expect(accountTab.closest('.custom-tabs-root')).toBeInTheDocument();
    expect(tablist).toHaveClass('custom-tabs-list', 'border-b-[2px]');
    expect(accountTab).toHaveClass('custom-tabs-trigger', 'gap-2.5');
    expect(disabledTab).toBeDisabled();
    expect(document.querySelector('.custom-tabs-indicator-root')).toBeInTheDocument();
    expect(document.querySelector('.custom-tabs-indicator')).toBeInTheDocument();
    expect(screen.getByText('Account panel')).toHaveClass('custom-tabs-content');

    await user.click(securityTab);

    expect(onValueChange).toHaveBeenCalledWith('security');
    expect(screen.getByText('Security panel')).toHaveClass('custom-tabs-content');
  });

  it('supports render hooks, force-mounted content and ConfigProvider defaults', () => {
    render(
      <ConfigProvider
        tabs={{
          classNames: {
            list: 'configured-tabs-list',
            trigger: 'configured-tabs-trigger'
          },
          enableIndicator: false,
          orientation: 'vertical',
          size: 'xs'
        }}
      >
        <Tabs
          defaultValue="summary"
          forceMountContent
          items={[
            {
              children: 'Summary panel',
              label: 'Summary',
              value: 'summary'
            },
            {
              children: 'Details panel',
              label: 'Details',
              value: 'details'
            }
          ]}
          value="summary"
          renderContent={({ active, item }) => (
            <span>
              {active ? 'Active' : 'Inactive'} {item.children}
            </span>
          )}
          renderTrigger={({ active, item }) => (
            <span>
              {item.label} {active ? 'selected' : 'idle'}
            </span>
          )}
        />
      </ConfigProvider>
    );

    const tablist = screen.getByRole('tablist');
    const summaryTab = screen.getByRole('tab', { name: 'Summary selected' });
    const detailsTab = screen.getByRole('tab', { name: 'Details idle' });

    expect(tablist).toHaveAttribute('aria-orientation', 'vertical');
    expect(tablist).toHaveClass('configured-tabs-list', 'flex-col', 'p-0.75');
    expect(tablist.childElementCount).toBe(2);
    expect(summaryTab).toHaveClass('configured-tabs-trigger', 'gap-1');
    expect(detailsTab).toHaveClass('configured-tabs-trigger');
    expect(screen.getByText('Active Summary panel')).toBeInTheDocument();
    expect(screen.getByText('Inactive Details panel')).toBeInTheDocument();
  });

  it('keeps the indicator inert when no tab is active', () => {
    render(
      <Tabs
        classNames={{
          indicatorRoot: 'empty-tabs-indicator-root'
        }}
        items={[
          {
            children: 'First panel',
            label: 'First',
            value: 'first'
          },
          {
            children: 'Second panel',
            label: 'Second',
            value: 'second'
          }
        ]}
      />
    );

    const indicatorRoot = document.querySelector('.empty-tabs-indicator-root') as HTMLElement;

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'First' })).not.toHaveAttribute('data-state', 'active');
    expect(indicatorRoot).toHaveStyle({
      '--skyroc-tabs-indicator-position': 'nullpx',
      '--skyroc-tabs-indicator-size': 'nullpx'
    });
  });

  it('passes the active flag to render functions when uncontrolled', async () => {
    const user = setupUser();

    render(
      <Tabs
        defaultValue="a"
        items={[
          { children: 'Panel A', label: 'A', value: 'a' },
          { children: 'Panel B', label: 'B', value: 'b' }
        ]}
        renderContent={({ active, item }) => `${item.children} ${active ? 'active' : 'inactive'}`}
        renderTrigger={({ active, item }) => `${item.label} ${active ? 'selected' : 'idle'}`}
      />
    );

    expect(screen.getByRole('tab', { name: 'A selected' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'B idle' }));

    expect(screen.getByRole('tab', { name: 'B selected' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'A idle' })).toBeInTheDocument();
    expect(screen.getByText('Panel B active')).toBeInTheDocument();
  });

  it('keeps the selection controlled by the value prop', async () => {
    const user = setupUser();
    const onValueChange = vi.fn();

    render(
      <Tabs
        items={[
          { children: 'Panel A', label: 'A', value: 'a' },
          { children: 'Panel B', label: 'B', value: 'b' }
        ]}
        value="a"
        onValueChange={onValueChange}
      />
    );

    await user.click(screen.getByRole('tab', { name: 'B' }));

    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
  });

  it('disables every trigger through the disabled prop', () => {
    render(
      <Tabs
        disabled
        defaultValue="a"
        items={[
          { children: 'Panel A', label: 'A', value: 'a' },
          { children: 'Panel B', label: 'B', value: 'b' }
        ]}
      />
    );

    screen.getAllByRole('tab').forEach(tab => expect(tab).toBeDisabled());
  });

  it('hides inactive force-mounted panels and exposes data-slot attributes', () => {
    const { container } = render(
      <Tabs
        forceMountContent
        defaultValue="a"
        items={[
          { children: 'Panel A', label: 'A', value: 'a' },
          { children: 'Panel B', label: 'B', value: 'b' }
        ]}
      />
    );

    expect(screen.getByText('Panel B')).toHaveClass('data-[state=inactive]:hidden');
    expect(screen.getByText('Panel B')).toHaveAttribute('data-state', 'inactive');

    ['tabs', 'tabs-list', 'tabs-trigger', 'tabs-content', 'tabs-indicator-root', 'tabs-indicator'].forEach(slot =>
      expect(container.querySelector(`[data-slot="${slot}"]`)).toBeInTheDocument()
    );
  });

  it('shows a horizontal indicator by default when composed by hand', () => {
    render(
      <TabsRoot defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </TabsRoot>
    );

    const indicatorRoot = document.querySelector('[data-slot="tabs-indicator-root"]');

    expect(indicatorRoot).toHaveClass('w-[var(--skyroc-tabs-indicator-size)]');
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('lets className win over classNames.root and passes contentProps to every panel', () => {
    render(
      <Tabs
        forceMountContent
        className="p-1"
        classNames={{ root: 'p-2' }}
        contentProps={{ className: 'custom-panel' }}
        data-testid="tabs-root"
        defaultValue="a"
        items={[
          { children: 'Panel A', label: 'A', value: 'a' },
          { children: 'Panel B', label: 'B', value: 'b' }
        ]}
      />
    );

    expect(screen.getByTestId('tabs-root')).toHaveClass('p-1');
    expect(screen.getByTestId('tabs-root')).not.toHaveClass('p-2');
    expect(screen.getByText('Panel A')).toHaveClass('custom-panel');
    expect(screen.getByText('Panel B')).toHaveClass('custom-panel');
  });
});
