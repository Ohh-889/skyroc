import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AvatarGroup, AvatarGroupCount } from '../src/components/avatar';
import { Popover } from '../src/components/popover';
import { Avatar } from '../src/preset/avatar';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen, waitFor } from './helpers/render';

const OriginalImage = window.Image;

type LoadListener = (event: { currentTarget: unknown }) => void;

function installLoadedImageMock() {
  class LoadedImage {
    complete = false;

    naturalWidth = 0;

    onload: (() => void) | null = null;

    onerror: (() => void) | null = null;

    private currentSrc = '';

    private readonly listeners: Record<string, Set<LoadListener>> = {};

    get src() {
      return this.currentSrc;
    }

    set src(value: string) {
      this.currentSrc = value;
      this.complete = true;
      this.naturalWidth = 1;

      queueMicrotask(() => {
        this.onload?.();
        this.listeners.load?.forEach(listener => {
          listener({ currentTarget: this });
        });
      });
    }

    addEventListener(type: string, listener: LoadListener) {
      this.listeners[type] ||= new Set();
      this.listeners[type].add(listener);
    }

    removeEventListener(type: string, listener: LoadListener) {
      this.listeners[type]?.delete(listener);
    }
  }

  vi.stubGlobal('Image', LoadedImage);
}

describe('Avatar', () => {
  afterEach(() => {
    vi.stubGlobal('Image', OriginalImage);
  });

  it('renders fallback content with root and fallback slot props', () => {
    render(
      <Avatar
        classNames={{
          fallback: 'custom-fallback',
          root: 'custom-root'
        }}
        fallback="WS"
        fallbackProps={{ 'aria-label': 'Avatar initials' }}
        rootProps={{ 'aria-label': 'Profile avatar' }}
        size="lg"
      />
    );

    const root = screen.getByLabelText('Profile avatar');
    const fallback = screen.getByLabelText('Avatar initials');

    expect(root).toHaveAttribute('data-slot', 'avatar-root');
    expect(root).toHaveClass('custom-root');
    expect(fallback).toHaveAttribute('data-slot', 'avatar-fallback');
    expect(fallback).toHaveClass('custom-fallback');
    expect(fallback).toHaveTextContent('WS');
  });

  it('renders the image when it has loaded and applies className to the root', async () => {
    installLoadedImageMock();

    render(
      <Avatar
        alt="Wang Shipeng"
        className="custom-root"
        classNames={{ image: 'configured-image' }}
        fallback="WS"
        src="/avatar.png"
      />
    );

    const image = await screen.findByRole('img', { name: 'Wang Shipeng' });

    expect(image).toHaveAttribute('data-slot', 'avatar-image');
    expect(image).toHaveAttribute('src', '/avatar.png');
    expect(image).toHaveClass('configured-image');
    expect(image).not.toHaveClass('custom-root');
    expect(image.closest('[data-slot="avatar-root"]')).toHaveClass('custom-root');
  });

  it('uses configured image class names', async () => {
    installLoadedImageMock();

    render(
      <Avatar
        alt="Configured avatar"
        classNames={{ image: 'configured-image' }}
        fallback="CA"
        src="/configured-avatar.png"
      />
    );

    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'Configured avatar' })).toHaveClass('configured-image');
    });
  });

  it('exposes the root ref and alt text while the image is unavailable', () => {
    const ref = createRef<HTMLSpanElement>();

    render(
      <Avatar
        alt="Wang Shipeng"
        fallback="WS"
        ref={ref}
      />
    );

    expect(ref.current).toHaveAttribute('data-slot', 'avatar-root');
    expect(screen.getByRole('img', { name: 'Wang Shipeng' })).toHaveTextContent('WS');
  });

  it('scales the fallback text with size and lets custom classes override it', () => {
    render(
      <>
        <Avatar
          fallback="XS"
          size="xs"
        />
        <Avatar
          classNames={{ fallback: 'text-[11px] text-primary-foreground' }}
          fallback="SM"
          size="sm"
        />
        <Avatar
          classNames={{ fallback: 'text-primary-foreground' }}
          fallback="XC"
          size="xs"
        />
      </>
    );

    expect(screen.getByText('XS')).toHaveClass('text-2xs');
    expect(screen.getByText('SM')).toHaveClass('text-[11px]', 'text-primary-foreground');
    expect(screen.getByText('SM')).not.toHaveClass('text-xs');
    expect(screen.getByText('XC')).toHaveClass('text-2xs', 'text-primary-foreground');
  });

  it('shares the group size, with an avatar size taking precedence and config coming last', () => {
    render(
      <ConfigProvider avatar={{ size: 'xs' }}>
        <AvatarGroup size="lg">
          <Avatar
            badge="b"
            fallback="A"
          />
          <Avatar
            fallback="B"
            size="sm"
          />
          <AvatarGroupCount>+5</AvatarGroupCount>
        </AvatarGroup>
        <Avatar fallback="C" />
      </ConfigProvider>
    );

    expect(screen.getByText('A').parentElement).toHaveClass('size-12');
    expect(screen.getByText('b')).toHaveClass('size-3');
    expect(screen.getByText('B').parentElement).toHaveClass('size-8');
    expect(screen.getByText('+5')).toHaveClass('size-12');
    expect(screen.getByText('C').parentElement).toHaveClass('size-6');
  });

  it('opens the full list from a group count rendered as a button', async () => {
    const user = userEvent.setup();

    render(
      <AvatarGroup size="lg">
        <Popover
          trigger={
            <AvatarGroupCount asChild>
              <button
                aria-label="View all members"
                type="button"
              >
                +5
              </button>
            </AvatarGroupCount>
          }
        >
          Full list
        </Popover>
      </AvatarGroup>
    );

    const trigger = screen.getByRole('button', { name: 'View all members' });

    expect(trigger).toHaveClass('size-12');
    expect(trigger).toHaveAttribute('data-slot', 'avatar-group-count');

    await user.tab();
    expect(trigger).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(await screen.findByText('Full list')).toBeInTheDocument();
  });
});
