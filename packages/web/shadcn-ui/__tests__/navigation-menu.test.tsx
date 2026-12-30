import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  NavigationMenu,
  NavigationMenuChildLink,
  NavigationMenuChildList,
  NavigationMenuChildListItem,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from '../src/components/navigation-menu';
import { NavigationMenu as NavigationMenuPreset } from '../src/preset/navigation-menu';
import { render, screen, setupUser, waitFor, within } from './helpers/render';

describe('NavigationMenu', () => {
  it('renders configured links, submenu items and custom slot classes', async () => {
    const user = setupUser();

    render(
      <NavigationMenu
        aria-label="Main navigation"
        className="custom-navigation-root"
        classNames={{
          arrow: 'custom-navigation-arrow',
          content: 'custom-navigation-content',
          item: 'custom-navigation-item',
          itemIcon: 'custom-navigation-item-icon',
          link: 'custom-navigation-link',
          linkIcon: 'custom-navigation-link-icon',
          list: 'custom-navigation-list',
          subItem: 'custom-navigation-sub-item',
          subLink: 'custom-navigation-sub-link',
          subLinkContent: 'custom-navigation-sub-link-content',
          subLinkDescription: 'custom-navigation-sub-link-description',
          subLinkLabel: 'custom-navigation-sub-link-label',
          subList: 'custom-navigation-sub-list',
          trigger: 'custom-navigation-trigger',
          triggerIcon: 'custom-navigation-trigger-icon',
          viewport: 'custom-navigation-viewport',
          viewportRoot: 'custom-navigation-viewport-root'
        }}
        defaultValue="products"
        items={[
          {
            href: '/docs',
            label: 'Docs',
            leading: <span aria-label="docs icon">D</span>,
            trailing: <span aria-label="docs trailing">Open docs</span>,
            type: 'link'
          },
          {
            children: [
              {
                description: 'Use ready-made UI blocks.',
                href: '/products/components',
                label: 'Components',
                leading: <span aria-label="components icon">C</span>
              },
              {
                disabled: true,
                href: '/products/templates',
                label: 'Templates',
                trailing: <span aria-label="templates trailing">Soon</span>
              }
            ],
            label: 'Products',
            value: 'products'
          }
        ]}
        size="lg"
      />
    );

    const navigation = screen.getByRole('navigation', { name: 'Main navigation' });

    expect(navigation).toHaveClass('custom-navigation-root');
    expect(screen.getAllByRole('list')[0]).toHaveClass('custom-navigation-list');
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('custom-navigation-item');
    expect(screen.getByRole('link', { name: /Docs/ })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('link', { name: /Docs/ })).toHaveClass('custom-navigation-link');
    expect(screen.getByLabelText('docs icon')).toHaveClass('custom-navigation-item-icon');
    expect(screen.getByLabelText('docs trailing')).toHaveTextContent('Open docs');

    const productsTrigger = screen.getByRole('button', { name: 'Products' });

    expect(productsTrigger).toHaveClass('custom-navigation-trigger');

    await user.hover(productsTrigger);

    await waitFor(() => {
      expect(productsTrigger).toHaveAttribute('data-state', 'open');
    });

    const childList = document.querySelector('[data-slot="navigation-menu-child-list"]');

    expect(childList).toHaveClass('custom-navigation-sub-list');
    expect(screen.getByRole('link', { name: /Components/ })).toHaveAttribute('href', '/products/components');
    expect(screen.getByRole('link', { name: /Components/ })).toHaveClass('custom-navigation-sub-link');
    expect(screen.getByText('Components')).toHaveClass('custom-navigation-sub-link-label');
    expect(screen.getByText('Use ready-made UI blocks.')).toHaveClass('custom-navigation-sub-link-description');
    expect(screen.getByLabelText('components icon')).toHaveClass('custom-navigation-item-icon');
    expect(screen.getByRole('link', { name: /Templates/ })).toHaveAttribute('data-disabled', '');
    expect(screen.getByLabelText('templates trailing')).toHaveTextContent('Soon');
    expect(document.querySelector('[data-slot="navigation-menu-content"]')).toHaveClass('custom-navigation-content');
    expect(document.querySelector('[data-slot="navigation-menu-viewport"]')).toHaveClass('custom-navigation-viewport');
    expect(document.querySelector('[data-slot="navigation-menu-viewport-root"]')).toHaveClass(
      'custom-navigation-viewport-root'
    );
  });

  it('treats items without children as standalone links and supports empty submenu content', async () => {
    const user = setupUser();

    render(
      <NavigationMenu
        items={[
          {
            href: '/pricing',
            label: 'Pricing'
          },
          {
            children: [],
            label: 'Resources',
            value: 'resources'
          }
        ]}
      />
    );

    expect(screen.getByRole('link', { name: /Pricing/ })).toHaveAttribute('href', '/pricing');

    await user.hover(screen.getByRole('button', { name: 'Resources' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Resources' })).toHaveAttribute('data-state', 'open');
    });

    const submenu = document.querySelector('[data-slot="navigation-menu-child-list"]');

    expect(submenu).toBeInTheDocument();
    expect(within(submenu as HTMLElement).queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders through the preset entry and supports disabled top-level links', () => {
    render(
      <NavigationMenuPreset
        aria-label="Wrapper navigation"
        items={[
          {
            disabled: true,
            href: '/disabled-docs',
            label: 'Disabled docs',
            type: 'link'
          },
          {
            href: '/guide',
            label: 'Guide',
            type: 'link'
          }
        ]}
      />
    );

    const disabledLink = screen.getByRole('link', { name: /Disabled docs/ });
    const guideLink = screen.getByRole('link', { name: /Guide/ });

    expect(screen.getByRole('navigation', { name: 'Wrapper navigation' })).toBeInTheDocument();
    expect(disabledLink).toHaveAttribute('href', '/disabled-docs');
    expect(disabledLink).toHaveAttribute('data-disabled', '');
    expect(guideLink).not.toHaveAttribute('data-disabled');
    expect(guideLink.querySelector('svg')).toHaveClass('lucide-arrow-up-right');
  });

  it('renders composable primitives for shadcn style usage', async () => {
    const user = setupUser();

    render(
      <NavigationMenuRoot
        aria-label="Primitive navigation"
        className="primitive-navigation-root"
        defaultValue="library"
      >
        <NavigationMenuList className="primitive-navigation-list">
          <NavigationMenuItem className="primitive-navigation-item">
            <NavigationMenuLink
              className="primitive-navigation-link"
              href="/home"
              leading={<span aria-label="home icon">H</span>}
            >
              Home
            </NavigationMenuLink>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger
              className="primitive-navigation-trigger"
              value="library"
            >
              Library
            </NavigationMenuTrigger>
            <NavigationMenuContent className="primitive-navigation-content">
              <NavigationMenuChildList className="primitive-navigation-child-list">
                <NavigationMenuChildListItem className="primitive-navigation-child-item">
                  <NavigationMenuChildLink
                    className="primitive-navigation-child-link"
                    description="Component references"
                    href="/library/components"
                  >
                    Components
                  </NavigationMenuChildLink>
                </NavigationMenuChildListItem>
              </NavigationMenuChildList>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>

        <NavigationMenuIndicator className="primitive-navigation-indicator" />
        <NavigationMenuViewport className="primitive-navigation-viewport" />
      </NavigationMenuRoot>
    );

    expect(screen.getByRole('navigation', { name: 'Primitive navigation' })).toHaveClass('primitive-navigation-root');
    expect(screen.getByRole('link', { name: /Home/ })).toHaveAttribute('data-slot', 'navigation-menu-link');
    expect(screen.getByRole('link', { name: /Home/ })).toHaveClass('primitive-navigation-link');
    expect(screen.getByLabelText('home icon')).toBeInTheDocument();

    await user.hover(screen.getByRole('button', { name: 'Library' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Library' })).toHaveAttribute('data-state', 'open');
    });

    expect(document.querySelector('[data-slot="navigation-menu-content"]')).toHaveClass('primitive-navigation-content');
    expect(screen.getByRole('link', { name: /Components/ })).toHaveClass('primitive-navigation-child-link');
    expect(screen.getByText('Component references')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="navigation-menu-viewport"]')).toHaveClass(
      'primitive-navigation-viewport'
    );
  });

  it('opens the entry matching defaultValue and value', () => {
    const items = [
      { children: [{ href: '/intro', label: 'Intro' }], label: 'Guide', value: 'guide' },
      { children: [{ href: '/dialog', label: 'Dialog' }], label: 'Components', value: 'components' }
    ];

    const { unmount } = render(
      <NavigationMenu
        defaultValue="guide"
        items={items}
      />
    );

    expect(screen.getByRole('button', { name: 'Guide' })).toHaveAttribute('data-state', 'open');
    expect(screen.getByRole('link', { name: 'Intro' })).toBeInTheDocument();
    unmount();

    render(
      <NavigationMenu
        items={items}
        value="components"
      />
    );

    expect(screen.getByRole('button', { name: 'Guide' })).toHaveAttribute('data-state', 'closed');
    expect(screen.getByRole('link', { name: 'Dialog' })).toBeInTheDocument();
  });

  it('renders the arrow only with showArrow and applies root and indicator classes', async () => {
    // Radix positions the arrow in a ResizeObserver callback, which the shared mock never calls
    // Radix 在 ResizeObserver 回调中定位箭头，而公共 mock 不会触发回调
    vi.stubGlobal(
      'ResizeObserver',
      class {
        private callback: () => void;

        constructor(callback: () => void) {
          this.callback = callback;
        }

        disconnect = vi.fn();

        observe() {
          queueMicrotask(this.callback);
        }

        unobserve = vi.fn();
      }
    );

    const props = {
      classNames: { indicator: 'custom-indicator', root: 'custom-root' },
      defaultValue: 'guide',
      items: [{ children: [{ href: '/intro', label: 'Intro' }], label: 'Guide', value: 'guide' }]
    };

    const { rerender } = render(<NavigationMenu {...props} />);

    expect(screen.getByRole('navigation')).toHaveClass('custom-root');
    expect(document.querySelector('[data-slot="navigation-menu-indicator"]')).not.toBeInTheDocument();

    rerender(
      <NavigationMenu
        {...props}
        showArrow
      />
    );

    await waitFor(() => {
      expect(document.querySelector('[data-slot="navigation-menu-indicator"]')).toHaveClass('custom-indicator');
    });

    vi.unstubAllGlobals();
  });

  it('blocks disabled links and keeps the panel open', () => {
    const onClick = vi.fn();
    const onSelect = vi.fn();

    render(
      <NavigationMenu
        defaultValue="guide"
        items={[
          {
            children: [{ disabled: true, href: '/intro', label: 'Intro', onClick, onSelect }],
            label: 'Guide',
            value: 'guide'
          },
          { disabled: true, href: '/help', label: 'Help', onClick, onSelect, type: 'link' }
        ]}
      />
    );

    for (const name of ['Intro', 'Help']) {
      const link = screen.getByRole('link', { name });

      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('tabindex', '-1');
      // fireEvent returns false when the default action is prevented
      // 默认行为被阻止时，fireEvent 返回 false
      expect(fireEvent.click(link)).toBe(false);
    }

    expect(onClick).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Guide' })).toHaveAttribute('data-state', 'open');
  });

  it('does not leak option fields to the DOM', () => {
    render(
      <NavigationMenu
        defaultValue="guide"
        items={[
          { children: [{ href: '/intro', label: 'Intro' }], label: 'Guide', type: 'item', value: 'guide' },
          { href: '/help', label: 'Help', type: 'link' }
        ]}
      />
    );

    for (const element of [
      screen.getByRole('button', { name: 'Guide' }),
      screen.getByRole('link', { name: 'Intro' }),
      screen.getByRole('link', { name: 'Help' })
    ]) {
      expect(element).not.toHaveAttribute('label');
      expect(element).not.toHaveAttribute('type');
    }
  });
});
