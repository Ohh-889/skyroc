import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../src/preset/config-provider';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerRoot,
  MessageScrollerViewport,
  useMessageScroller
} from '../src/preset/message-scroller';
import { render, screen, setupUser } from './helpers/render';

// Scrolling itself needs a real layout and is covered by the playground e2e tests.
// 滚动行为依赖真实布局，由 playground 的 e2e 测试覆盖

describe('MessageScroller', () => {
  it('renders an accessible log inside the scrollable region and forwards refs', () => {
    const rootRef = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLDivElement>();
    const buttonRef = createRef<HTMLButtonElement>();

    render(
      <MessageScroller
        ref={rootRef}
        buttonProps={{ ref: buttonRef }}
        viewportProps={{ 'aria-label': 'Support chat', ref: viewportRef }}
      >
        <MessageScrollerItem
          ref={itemRef}
          messageId="first"
          scrollAnchor
        >
          Hello
        </MessageScrollerItem>
      </MessageScroller>
    );

    const viewport = screen.getByRole('region', { name: 'Support chat' });

    expect(rootRef.current).toHaveAttribute('data-slot', 'message-scroller-root');
    expect(viewportRef.current).toBe(viewport);
    expect(viewport).toContainElement(screen.getByRole('log'));
    expect(itemRef.current).toHaveAttribute('data-message-id', 'first');
    expect(itemRef.current).toHaveAttribute('data-scroll-anchor', 'true');
    expect(buttonRef.current).toHaveAttribute('data-slot', 'message-scroller-button');
  });

  it('merges the scroll area into one scroll container without losing its own slots', () => {
    const { container } = render(<MessageScroller dir="rtl">Hello</MessageScroller>);

    const viewports = container.querySelectorAll('[data-radix-scroll-area-viewport]');

    expect(viewports).toHaveLength(1);
    expect(viewports[0]).toBe(screen.getByRole('region'));
    expect(viewports[0]).toHaveAttribute('data-slot', 'message-scroller-viewport');
    expect(viewports[0].parentElement).toHaveAttribute('data-slot', 'message-scroller-root');
    expect(viewports[0].parentElement).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('log').parentElement).toBe(viewports[0]);
    expect(screen.getByRole('log')).toHaveStyle({ display: 'flex' });
  });

  it('keeps the button inert while there is nothing to scroll to', () => {
    const { container } = render(<MessageScroller>Hello</MessageScroller>);

    const button = container.querySelector('[data-slot="message-scroller-button"]');

    expect(button).toHaveAttribute('aria-label', 'Scroll to end');
    expect(button).toHaveAttribute('data-active', 'false');
    expect(button).toHaveAttribute('inert');
    expect(button).toHaveAttribute('tabindex', '-1');
  });

  it('passes size and class names, and hides the button', () => {
    const { container, rerender } = render(
      <MessageScroller
        classNames={{ button: 'custom-button', content: 'custom-content', viewport: 'custom-viewport' }}
        size="lg"
      >
        Hello
      </MessageScroller>
    );

    expect(screen.getByRole('region')).toHaveClass('custom-viewport');
    expect(screen.getByRole('log')).toHaveClass('custom-content', 'gap-7');
    expect(container.querySelector('[data-slot="message-scroller-button"]')).toHaveClass('custom-button', 'h-9');

    rerender(<MessageScroller showButton={false}>Hello</MessageScroller>);

    expect(container.querySelector('[data-slot="message-scroller-button"]')).not.toBeInTheDocument();
  });

  it('applies the global config, letting own props win', () => {
    render(
      <ConfigProvider messageScroller={{ size: 'xl' }}>
        <MessageScroller>Inherited</MessageScroller>
        <MessageScroller size="xs">Own</MessageScroller>
      </ConfigProvider>
    );

    expect(screen.getByText('Inherited')).toHaveClass('gap-8');
    expect(screen.getByText('Own')).toHaveClass('gap-4');
  });

  it('lets controls outside the frame scroll to a message when composed by hand', async () => {
    const user = setupUser();
    const handleResult = vi.fn();

    const Jump = () => {
      const { scrollToMessage } = useMessageScroller();

      return (
        <>
          <button
            type="button"
            onClick={() => handleResult(scrollToMessage('first'))}
          >
            Jump
          </button>
          <button
            type="button"
            onClick={() => handleResult(scrollToMessage('missing'))}
          >
            Jump to missing
          </button>
        </>
      );
    };

    render(
      <MessageScrollerProvider>
        <Jump />
        <MessageScrollerRoot>
          <MessageScrollerViewport>
            <MessageScrollerContent>
              <MessageScrollerItem messageId="first">Hello</MessageScrollerItem>
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start">Top</MessageScrollerButton>
        </MessageScrollerRoot>
      </MessageScrollerProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Jump' }));
    await user.click(screen.getByRole('button', { name: 'Jump to missing' }));

    expect(handleResult.mock.calls).toEqual([[true], [false]]);
    expect(screen.getByText('Top')).not.toHaveAttribute('aria-label');
    expect(screen.getByText('Top')).toHaveAttribute('data-direction', 'start');
  });
});
