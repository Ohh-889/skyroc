import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Attachment, AttachmentGroup, AttachmentTrigger } from '../src/preset/attachment';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen, setupUser } from './helpers/render';

describe('Attachment', () => {
  it('renders media, title and description in their slots', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Attachment
        ref={ref}
        className="custom-root"
        classNames={{ description: 'custom-description', root: 'configured-root', title: 'custom-title' }}
        description="2.4 MB"
        media={<svg aria-label="file icon" />}
        size="lg"
        title="report.pdf"
      />
    );

    const root = ref.current;
    const title = screen.getByText('report.pdf');
    const description = screen.getByText('2.4 MB');
    const media = screen.getByLabelText('file icon').parentElement;

    expect(root).toHaveAttribute('data-slot', 'attachment-root');
    expect(root).toHaveAttribute('data-orientation', 'horizontal');
    expect(root).toHaveAttribute('data-state', 'done');
    expect(root).toHaveClass('custom-root', 'text-base');
    expect(root).not.toHaveClass('configured-root');
    expect(root).not.toHaveAttribute('title');
    expect(title).toHaveAttribute('data-slot', 'attachment-title');
    expect(title).toHaveClass('custom-title');
    expect(description).toHaveAttribute('data-slot', 'attachment-description');
    expect(description).toHaveClass('custom-description', 'text-sm');
    expect(media).toHaveAttribute('data-slot', 'attachment-media');
    expect(media).toHaveAttribute('data-variant', 'icon');
    expect(media).toHaveClass('w-12');
  });

  it('omits the parts that are not given', () => {
    const { container } = render(<Attachment actions={[]} />);

    expect(container.querySelector('[data-slot="attachment-root"]')).toBeEmptyDOMElement();
  });

  it('exposes the state, orientation and media variant', () => {
    const { container } = render(
      <Attachment
        media={
          <img
            alt="Studio"
            src="/studio.jpg"
          />
        }
        mediaVariant="image"
        orientation="vertical"
        state="uploading"
        title="studio.jpg"
      />
    );

    const root = container.querySelector('[data-slot="attachment-root"]');

    expect(root).toHaveAttribute('data-orientation', 'vertical');
    expect(root).toHaveAttribute('data-state', 'uploading');
    expect(screen.getByRole('img', { name: 'Studio' }).parentElement).toHaveAttribute('data-variant', 'image');
  });

  it('keeps the actions and the card trigger independent', async () => {
    const user = setupUser();
    const handleRemove = vi.fn();
    const handlePreview = vi.fn();

    render(
      <Attachment
        actions={[{ 'aria-label': 'Remove notes.txt', children: 'x', onClick: handleRemove }]}
        classNames={{ action: 'custom-action', trigger: 'custom-trigger' }}
        title="notes.txt"
        triggerProps={{ 'aria-label': 'Preview notes.txt', onClick: handlePreview }}
      />
    );

    const remove = screen.getByRole('button', { name: 'Remove notes.txt' });
    const preview = screen.getByRole('button', { name: 'Preview notes.txt' });

    expect(remove).toHaveAttribute('type', 'button');
    expect(remove).toHaveClass('custom-action');
    expect(preview).toHaveAttribute('type', 'button');
    expect(preview).toHaveClass('custom-trigger');

    await user.click(remove);

    expect(handleRemove).toHaveBeenCalledTimes(1);
    expect(handlePreview).not.toHaveBeenCalled();

    await user.click(preview);

    expect(handlePreview).toHaveBeenCalledTimes(1);
    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  it('renders the trigger as a link with asChild', () => {
    render(
      <Attachment title="report.pdf">
        <AttachmentTrigger asChild>
          <a
            aria-label="Open report.pdf"
            href="/report.pdf"
          />
        </AttachmentTrigger>
      </Attachment>
    );

    const link = screen.getByRole('link', { name: 'Open report.pdf' });

    expect(link).toHaveAttribute('data-slot', 'attachment-trigger');
    expect(link).toHaveAttribute('href', '/report.pdf');
    expect(link).not.toHaveAttribute('type');
  });
});

describe('AttachmentGroup', () => {
  it('renders items in order, followed by children', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <AttachmentGroup
        ref={ref}
        aria-label="Project files"
        className="custom-group"
        items={[{ key: 'brief', title: 'brief.pdf' }, { title: 'report.pdf' }]}
        role="group"
      >
        <Attachment title="extra.pdf" />
      </AttachmentGroup>
    );

    const group = screen.getByRole('group', { name: 'Project files' });

    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute('data-slot', 'attachment-group');
    expect(group).toHaveClass('custom-group');
    expect(Array.from(group.children, child => child.textContent)).toEqual(['brief.pdf', 'report.pdf', 'extra.pdf']);
  });

  it('applies the global config to attachments and items, letting own props win', () => {
    render(
      <ConfigProvider attachment={{ orientation: 'vertical', size: 'lg' }}>
        <Attachment data-testid="single" />
        <AttachmentGroup
          items={[
            { 'aria-label': 'inherited', role: 'group' },
            { 'aria-label': 'own', orientation: 'horizontal', role: 'group', size: 'xs' }
          ]}
        />
      </ConfigProvider>
    );

    for (const root of [screen.getByTestId('single'), screen.getByRole('group', { name: 'inherited' })]) {
      expect(root).toHaveAttribute('data-orientation', 'vertical');
      expect(root).toHaveClass('text-base');
    }

    const own = screen.getByRole('group', { name: 'own' });

    expect(own).toHaveAttribute('data-orientation', 'horizontal');
    expect(own).toHaveClass('text-2xs');
  });
});
