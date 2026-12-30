import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, AvatarGroup, AvatarGroupCount } from '../src/preset/avatar';
import { Button } from '../src/preset/button';
import { Card } from '../src/preset/card';
import { Checkbox, CheckboxCard, CheckboxGroup, CheckboxGroupCard } from '../src/preset/checkbox';
import { ConfigProvider } from '../src/preset/config-provider';
import { useComponentConfig } from '../src/preset/config-provider/context';
import { Form, FormComputedField } from '../src/preset/form';
import { Menubar } from '../src/preset/menubar';
import { NavigationMenu } from '../src/preset/navigation-menu';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../src/preset/resizable';
import { SkeletonContainer } from '../src/preset/skeleton';
import { ToggleGroup } from '../src/preset/toggle-group';

interface ConfigProbeProps {
  /** Accessible label used to query the rendered config probe. */
  label: string;
}

const ConfigProbe = (props: ConfigProbeProps) => {
  const { label } = props;
  const config = useComponentConfig('button') as {
    /** Theme color injected by the config provider. */
    color?: string;
    /** Text direction injected for components that accept direction. */
    dir?: string;
    /** Component size injected by the config provider. */
    size?: string;
  };

  return (
    <output
      aria-label={label}
      data-color={config.color}
      data-dir={config.dir}
      data-size={config.size}
    />
  );
};

describe('ConfigProvider', () => {
  it('provides size, direction and component defaults to component configs', () => {
    render(
      <ConfigProvider
        button={{ color: 'destructive' }}
        direction="rtl"
        size="lg"
      >
        <ConfigProbe label="button config" />
      </ConfigProvider>
    );

    const output = screen.getByLabelText('button config');

    expect(output).toHaveAttribute('data-color', 'destructive');
    expect(output).toHaveAttribute('data-size', 'lg');
    expect(output).toHaveAttribute('data-dir', 'rtl');
  });

  it('lets component props override provider defaults', () => {
    render(
      <ConfigProvider button={{ color: 'destructive', size: 'lg' }}>
        <Button
          color="success"
          size="sm"
        >
          Save
        </Button>
      </ConfigProvider>
    );

    const button = screen.getByRole('button', { name: 'Save' });

    expect(button).toHaveClass('focus-visible:ring-success', 'text-xs');
    expect(button).not.toHaveClass('focus-visible:ring-destructive', 'text-base');
  });

  it('keeps the primary color and adds no color attribute when only a theme is set', () => {
    render(
      <ConfigProvider theme={{ color: 'default' }}>
        <Button>Save</Button>
        <Card data-testid="card">Body</Card>
      </ConfigProvider>
    );

    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('bg-primary', 'focus-visible:ring-primary');
    expect(screen.getByTestId('card')).not.toHaveAttribute('color');
  });

  it('applies the avatar size to the group and its count', () => {
    render(
      <ConfigProvider avatar={{ className: 'configured-avatar', size: 'xl' }}>
        <AvatarGroup data-testid="group">
          <Avatar fallback="A" />
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </ConfigProvider>
    );

    expect(screen.getByTestId('group')).toHaveClass('-space-x-3.5');
    expect(screen.getByTestId('group')).not.toHaveClass('configured-avatar');
    expect(screen.getByText('A').parentElement).toHaveClass('size-14', 'configured-avatar');
    expect(screen.getByText('+3')).toHaveClass('size-14');
  });

  it('applies the checkbox config to groups and cards without the single checkbox className', () => {
    const { container } = render(
      <ConfigProvider checkbox={{ className: 'configured-checkbox', color: 'success', size: 'xl' }}>
        <Checkbox>Single</Checkbox>
        <CheckboxGroup items={[{ label: 'Group', value: 'group' }]} />
        <CheckboxCard label="Card" />
        <CheckboxGroupCard items={[{ label: 'Group card', value: 'group-card' }]} />
      </ConfigProvider>
    );

    const controls = screen.getAllByRole('checkbox');

    expect(controls).toHaveLength(4);
    controls.forEach(control => expect(control).toHaveClass('border-success', 'size-5'));
    expect(container.querySelectorAll('.configured-checkbox')).toHaveLength(1);
  });

  it('applies the form field config to computed fields', () => {
    const { container } = render(
      <ConfigProvider formField={{ className: 'configured-field' }}>
        <Form>
          <FormComputedField
            compute={() => 'total'}
            deps={[]}
            label="Total"
            name="total"
          >
            <input />
          </FormComputedField>
        </Form>
      </ConfigProvider>
    );

    expect(container.querySelector('.configured-field')).toBeInTheDocument();
  });

  it('applies the config to toggle groups, menubars and navigation menus', () => {
    render(
      <ConfigProvider
        menubar={{ className: 'configured-menubar' }}
        navigationMenu={{ className: 'configured-navigation' }}
        size="lg"
        toggleGroup={{ variant: 'outline' }}
      >
        <ToggleGroup
          items={[{ label: 'Bold', value: 'bold' }]}
          type="single"
        />
        <Menubar items={[{ children: [], label: 'File' }]} />
        <NavigationMenu items={[{ href: '/', label: 'Home', type: 'link' }]} />
      </ConfigProvider>
    );

    expect(screen.getByRole('radio', { name: 'Bold' })).toHaveClass('h-9', 'border');
    expect(screen.getByRole('menubar')).toHaveClass('configured-menubar');
    expect(screen.getByRole('navigation')).toHaveClass('configured-navigation');
    expect(screen.getByRole('navigation')).not.toHaveAttribute('size');
  });

  it('applies the resizable config to groups and handles', () => {
    const { container } = render(
      <ConfigProvider resizable={{ classNames: { handleIconRoot: 'configured-icon' }, size: 'lg', withHandle: true }}>
        <ResizablePanelGroup data-testid="panels">
          <ResizablePanel>Left</ResizablePanel>
          <ResizableHandle />
          <ResizablePanel>Right</ResizablePanel>
        </ResizablePanelGroup>
      </ConfigProvider>
    );

    expect(container.querySelector('.configured-icon')).toHaveClass('w-3.5');
    expect(container.querySelector('.text-base')).toBeInTheDocument();
  });

  it('applies the skeleton config without passing size on to the DOM', () => {
    const { container } = render(
      <ConfigProvider skeleton={{ animation: 'wave' }}>
        <SkeletonContainer loading>
          <p>Text</p>
        </SkeletonContainer>
      </ConfigProvider>
    );

    expect(container.querySelector('[data-slot="skeleton-text"]')).toHaveClass('animate-skeleton-wave');
    expect(container.querySelector('[data-slot="skeleton-container"]')).not.toHaveAttribute('size');
  });

  it('writes no theme styles unless a theme is set', () => {
    const { container } = render(<ConfigProvider>content</ConfigProvider>);

    expect(container.querySelector('style')).not.toBeInTheDocument();
  });

  it('writes the theme colors for light and dark, and follows later changes', () => {
    const { container, rerender } = render(<ConfigProvider theme={{ color: 'blue' }}>content</ConfigProvider>);
    const blue = container.querySelector('style')?.textContent;

    expect(blue).toMatch(/^:root\{.*--primary:.*--primary-500:.*\}\.dark\{.*--primary:/);
    expect(blue).not.toMatch(/--radius|--sidebar-|--success/);

    rerender(<ConfigProvider theme={{ color: 'rose' }}>content</ConfigProvider>);

    expect(container.querySelectorAll('style')).toHaveLength(1);
    expect(container.querySelector('style')?.textContent).not.toBe(blue);

    rerender(<ConfigProvider>content</ConfigProvider>);

    expect(container.querySelector('style')).not.toBeInTheDocument();
  });

  it('writes only the radius when the color is not set', () => {
    const { container } = render(<ConfigProvider theme={{ radius: 1 }}>content</ConfigProvider>);

    expect(container.querySelector('style')?.textContent).toBe(':root{--radius:1rem;}');
  });

  it('uses a custom dark selector and keeps values from closing the style tag', () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          color: { base: 'blue', light: { ring: '</style><i>' as '0 0% 0%' } },
          darkSelector: '.night'
        }}
      >
        content
      </ConfigProvider>
    );

    expect(container.querySelector('i')).not.toBeInTheDocument();
    expect(container.querySelector('style')?.textContent).toContain('.night{');
    expect(container.querySelector('style')?.textContent).not.toContain('<');
  });
});
