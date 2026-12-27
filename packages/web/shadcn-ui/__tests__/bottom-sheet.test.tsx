import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetRoot,
  BottomSheetTitle,
  BottomSheetTrigger
} from '../src/preset/bottom-sheet';
import { render, screen, waitFor } from './helpers/render';

describe('BottomSheet', () => {
  it('opens from the trigger and renders title, description, content, footer and close action', async () => {
    const onOpenChange = vi.fn();

    render(
      <BottomSheet
        showClose
        classNames={{
          close: 'custom-close',
          content: 'custom-sheet-content',
          contentBody: 'custom-content-body',
          description: 'custom-description',
          footer: 'custom-footer',
          header: 'custom-header',
          knob: 'custom-knob',
          overlay: 'custom-overlay',
          title: 'custom-title'
        }}
        closeProps={{ children: <button type="button">Close sheet</button> }}
        description="Choose the next action."
        footer={<button type="button">Apply</button>}
        title="Sheet actions"
        trigger={<button type="button">Open sheet</button>}
        onOpenChange={onOpenChange}
      >
        <p>Sheet body</p>
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open sheet' }));

    const dialog = await screen.findByRole('dialog');

    expect(dialog).toHaveAttribute('data-slot', 'bottom-sheet-content');
    expect(dialog).toHaveClass('custom-sheet-content');
    expect(screen.getByText('Sheet actions')).toHaveClass('custom-title');
    expect(screen.getByText('Choose the next action.')).toHaveClass('custom-description');
    expect(screen.getByText('Sheet body').parentElement).toHaveClass('custom-content-body');
    expect(screen.getByRole('button', { name: 'Apply' }).parentElement).toHaveClass('custom-footer');

    fireEvent.click(screen.getByRole('button', { name: 'Close sheet' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(dialog).toHaveAttribute('data-state', 'closed');
    });
  });

  it('can render without close button and footer', async () => {
    render(
      <BottomSheet
        description="Read-only details."
        title="Details"
        trigger={<button type="button">Open details</button>}
      >
        Read-only content
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Read-only content')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close sheet' })).not.toBeInTheDocument();
  });

  it('uses the default footer layout class when no footer class name is configured', async () => {
    render(
      <BottomSheet
        description="Default footer description."
        footer={<button type="button">Confirm</button>}
        title="Default footer"
        trigger={<button type="button">Open default footer sheet</button>}
      >
        Default footer content
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open default footer sheet' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' }).parentElement).toHaveClass('flex-col-reverse!');
  });

  it('applies size to the content body and knob', async () => {
    render(
      <BottomSheet
        classNames={{ knob: 'custom-knob' }}
        description="Large sheet description."
        size="2xl"
        title="Large sheet"
        trigger={<button type="button">Open large sheet</button>}
      >
        <p>Large body</p>
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open large sheet' }));

    const dialog = await screen.findByRole('dialog');

    expect(screen.getByText('Large body').parentElement).toHaveClass('max-w-3xl', 'text-xl');
    expect(dialog.querySelector('.custom-knob')).toHaveClass('h-3.5', 'w-40');
  });

  it('opens and closes when composed from the parts', async () => {
    render(
      <BottomSheetRoot>
        <BottomSheetTrigger asChild>
          <button type="button">Open parts</button>
        </BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetTitle>Parts title</BottomSheetTitle>
          <BottomSheetDescription>Parts description</BottomSheetDescription>
          <BottomSheetClose>
            <button type="button">Close parts</button>
          </BottomSheetClose>
        </BottomSheetContent>
      </BottomSheetRoot>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open parts' }));

    const dialog = await screen.findByRole('dialog', { name: 'Parts title' });

    fireEvent.click(screen.getByRole('button', { name: 'Close parts' }));

    await waitFor(() => {
      expect(dialog).toHaveAttribute('data-state', 'closed');
    });
  });

  it('omits the description element and its reference when no description is given', async () => {
    render(
      <BottomSheet
        title="No description"
        trigger={<button type="button">Open plain sheet</button>}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open plain sheet' }));

    const dialog = await screen.findByRole('dialog');

    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(dialog.querySelector('[data-slot="dialog-description"]')).not.toBeInTheDocument();
  });

  it('keeps the knob outside the scrollable body and free of vaul handle styles', async () => {
    render(
      <BottomSheet
        description="Scrollable description."
        title="Scrollable"
        trigger={<button type="button">Open scrollable sheet</button>}
      >
        <p>Scrollable body</p>
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open scrollable sheet' }));

    const dialog = await screen.findByRole('dialog');
    const knob = dialog.querySelector('[data-slot="bottom-sheet-knob"]');

    expect(knob?.parentElement).toBe(dialog);
    expect(knob).not.toHaveAttribute('data-vaul-handle');
    expect(screen.getByText('Scrollable body').parentElement).toHaveClass('overflow-y-auto');
  });
});
