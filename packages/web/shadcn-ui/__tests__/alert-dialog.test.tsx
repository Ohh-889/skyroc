import { describe, expect, it, vi } from 'vitest';
import { AlertDialog } from '../src/preset/alert-dialog';
import { render, screen, setupUser, waitFor } from './helpers/render';

describe('AlertDialog', () => {
  it('opens from the trigger and runs cancel or OK actions', async () => {
    const user = setupUser();
    const onCancel = vi.fn();
    const onOk = vi.fn();

    render(
      <AlertDialog
        cancelText="Keep"
        description="This action cannot be undone."
        okText="Delete"
        title="Delete project"
        trigger={<button type="button">Open alert</button>}
        type="destructive"
        onCancel={onCancel}
        onOk={onOk}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Open alert' }));

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Delete project')).toBeInTheDocument();
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keep' }));

    expect(onCancel).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Open alert' }));
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onOk).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  it('can hide the cancel action while keeping the OK action', async () => {
    const user = setupUser();
    const onOk = vi.fn();

    render(
      <AlertDialog
        showCancel={false}
        description="Only the primary action is available."
        okText="Continue"
        title="Continue setup"
        trigger={<button type="button">Open primary alert</button>}
        onOk={onOk}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Open primary alert' }));

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(onOk).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  it('supports custom footer content and slot class names', async () => {
    const user = setupUser();
    const onCustomAction = vi.fn();

    render(
      <AlertDialog
        classNames={{
          content: 'custom-content',
          description: 'custom-description',
          footer: 'custom-footer',
          header: 'custom-header',
          title: 'custom-title'
        }}
        description="Custom footer description."
        footer={
          <button
            type="button"
            onClick={onCustomAction}
          >
            Archive
          </button>
        }
        title="Archive record"
        trigger={<button type="button">Open custom alert</button>}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Open custom alert' }));

    const dialog = await screen.findByRole('alertdialog');

    expect(dialog).toHaveClass('custom-content');
    expect(screen.getByText('Archive record')).toHaveClass('custom-title');
    expect(screen.getByText('Custom footer description.')).toHaveClass('custom-description');
    expect(screen.getByRole('button', { name: 'Archive' }).parentElement).toHaveClass('custom-footer');

    await user.click(screen.getByRole('button', { name: 'Archive' }));

    expect(onCustomAction).toHaveBeenCalledOnce();
  });

  it('supports controlled state without leaking root props to the DOM', async () => {
    const user = setupUser();
    const onOpenChange = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AlertDialog
        open
        description="Controlled description."
        title="Controlled"
        onOpenChange={onOpenChange}
      />
    );

    expect(screen.getByRole('alertdialog')).not.toHaveAttribute('open');
    expect(consoleError).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'OK' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    consoleError.mockRestore();
  });

  it('stays open when onOk prevents the default behavior', async () => {
    const user = setupUser();

    render(
      <AlertDialog
        defaultOpen
        description="Async description."
        title="Async"
        onOk={event => event.preventDefault()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'OK' }));

    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-state', 'open');
  });

  it('renders into a custom container or in place when the portal is disabled', () => {
    const portalContainer = document.createElement('div');
    document.body.append(portalContainer);

    const { unmount } = render(
      <AlertDialog
        defaultOpen
        container={portalContainer}
        description="Container description."
        title="Container"
      />
    );

    expect(portalContainer).toContainElement(screen.getByText('Container'));
    unmount();
    portalContainer.remove();

    const { container } = render(
      <AlertDialog
        defaultOpen
        disabledPortal
        description="Inline description."
        title="Inline"
      />
    );

    expect(container).toContainElement(screen.getByText('Inline'));
  });

  it('applies the icon class name to custom icons', () => {
    render(
      <AlertDialog
        defaultOpen
        classNames={{ icon: 'custom-icon' }}
        description="Icon description."
        icon={<span aria-label="heart" />}
        title="Icon"
      />
    );

    expect(screen.getByLabelText('heart')).toHaveClass('custom-icon');
  });

  it('waits for the exit animation before unmounting', async () => {
    const user = setupUser();
    const getComputedStyle = window.getComputedStyle.bind(window);
    const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const styles = getComputedStyle(element, pseudo);

      return new Proxy(styles, {
        get(target, key) {
          // Presence 会缓存 styles，需像真实浏览器一样实时反映 data-state
          if (key === 'animationName') return element.getAttribute('data-state') === 'closed' ? 'exit' : 'enter';

          const value = Reflect.get(target, key, target);
          return typeof value === 'function' ? value.bind(target) : value;
        }
      });
    });

    render(
      <AlertDialog
        defaultOpen
        description="Animated description."
        title="Animated"
      />
    );

    await user.click(screen.getByRole('button', { name: 'OK' }));

    expect(document.querySelector('[data-slot="alert-dialog-content"]')).toHaveAttribute('data-state', 'closed');
    spy.mockRestore();
  });
});
