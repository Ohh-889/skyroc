import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions, BubbleRoot } from '../src/preset/bubble';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen, setupUser } from './helpers/render';

describe('Bubble', () => {
  it('renders the message with default attributes and no reactions', () => {
    const ref = createRef<HTMLDivElement>();

    const { container } = render(<Bubble ref={ref}>Hello</Bubble>);

    const content = screen.getByText('Hello');
    const root = content.parentElement;

    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute('data-slot', 'bubble-root');
    expect(root).toHaveAttribute('data-align', 'start');
    expect(root).toHaveAttribute('data-variant', 'default');
    expect(content).toHaveAttribute('data-slot', 'bubble-content');
    expect(content).toHaveClass('text-sm');
    expect(container.querySelector('[data-slot="bubble-reactions"]')).not.toBeInTheDocument();
  });

  it('passes size, class names and part props to the content and reactions', () => {
    render(
      <Bubble
        align="end"
        className="custom-root"
        classNames={{ content: 'custom-content', reactions: 'custom-reactions', root: 'configured-root' }}
        reactions={<span>👍</span>}
        reactionsProps={{ align: 'start', 'aria-label': 'Reactions: thumbs up', role: 'img', side: 'top' }}
        size="lg"
        variant="tinted"
      >
        Shipped
      </Bubble>
    );

    const content = screen.getByText('Shipped');
    const root = content.parentElement;
    const reactions = screen.getByRole('img', { name: 'Reactions: thumbs up' });

    expect(root).toHaveAttribute('data-align', 'end');
    expect(root).toHaveAttribute('data-variant', 'tinted');
    expect(root).toHaveClass('custom-root');
    expect(root).not.toHaveClass('configured-root');
    expect(content).toHaveClass('custom-content', 'text-base');
    expect(reactions).toHaveAttribute('data-align', 'start');
    expect(reactions).toHaveAttribute('data-side', 'top');
    expect(reactions).toHaveClass('custom-reactions', 'text-base', 'top-0', 'start-3');
  });

  it('renders the content as a button with asChild', async () => {
    const user = setupUser();
    const handleClick = vi.fn();

    render(
      <Bubble contentProps={{ asChild: true }}>
        <button
          type="button"
          onClick={handleClick}
        >
          Reset password
        </button>
      </Bubble>
    );

    const button = screen.getByRole('button', { name: 'Reset password' });

    expect(button).toHaveAttribute('data-slot', 'bubble-content');

    await user.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('keeps a reaction button independent of the message link', async () => {
    const user = setupUser();
    const handleOpen = vi.fn();
    const handleReact = vi.fn();

    render(
      <Bubble
        contentProps={{ asChild: true }}
        reactions={
          <button
            type="button"
            onClick={handleReact}
          >
            Like
          </button>
        }
      >
        <a
          href="#report"
          onClick={handleOpen}
        >
          View report
        </a>
      </Bubble>
    );

    const link = screen.getByRole('link', { name: 'View report' });

    expect(link).toHaveAttribute('data-slot', 'bubble-content');
    expect(link).toHaveAttribute('href', '#report');

    await user.click(screen.getByRole('button', { name: 'Like' }));

    expect(handleReact).toHaveBeenCalledTimes(1);
    expect(handleOpen).not.toHaveBeenCalled();
  });

  it('removes the default bottom-end reactions when the last reaction is cleared', () => {
    const { rerender } = render(
      <Bubble
        reactions="👍"
        reactionsProps={{ 'aria-label': 'Liked', role: 'img' }}
      >
        Delivered
      </Bubble>
    );

    const reactions = screen.getByRole('img', { name: 'Liked' });

    expect(reactions).toHaveAttribute('data-align', 'end');
    expect(reactions).toHaveAttribute('data-side', 'bottom');

    rerender(<Bubble reactions={null}>Delivered</Bubble>);

    expect(reactions).not.toBeInTheDocument();
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });

  it('composes the parts by hand', () => {
    render(
      <BubbleRoot variant="outline">
        <BubbleContent size="xs">Composed</BubbleContent>
        <BubbleReactions>ok</BubbleReactions>
      </BubbleRoot>
    );

    expect(screen.getByText('Composed').parentElement).toHaveAttribute('data-variant', 'outline');
    expect(screen.getByText('Composed')).toHaveClass('text-2xs');
    expect(screen.getByText('ok')).toHaveClass('bottom-0', 'end-3');
  });
});

describe('BubbleGroup', () => {
  it('renders items in order, followed by children', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <BubbleGroup
        ref={ref}
        className="custom-group"
        items={[
          { children: 'First', key: 'first' },
          { align: 'end', children: 'Second' }
        ]}
      >
        <Bubble>Third</Bubble>
      </BubbleGroup>
    );

    expect(ref.current).toHaveAttribute('data-slot', 'bubble-group');
    expect(ref.current).toHaveClass('custom-group');
    expect(Array.from(ref.current!.children, child => child.textContent)).toEqual(['First', 'Second', 'Third']);
    expect(screen.getByText('Second').parentElement).toHaveAttribute('data-align', 'end');
  });

  it('keeps an unsent reply with its keyed message when items change order', async () => {
    const user = setupUser();
    const first = { children: <input aria-label="Reply to Alice" />, key: 'alice' };
    const second = { children: <input aria-label="Reply to Bob" />, key: 'bob' };
    const { rerender } = render(<BubbleGroup items={[first, second]} />);

    await user.type(screen.getByRole('textbox', { name: 'Reply to Alice' }), 'Sounds good');
    rerender(<BubbleGroup items={[second, first]} />);

    const [bob, alice] = screen.getAllByRole('textbox');

    expect(bob).toHaveAccessibleName('Reply to Bob');
    expect(bob).toHaveValue('');
    expect(alice).toHaveAccessibleName('Reply to Alice');
    expect(alice).toHaveValue('Sounds good');
  });

  it('keeps custom children when the items list is cleared', () => {
    const { rerender } = render(
      <BubbleGroup items={[{ children: 'Previous message' }]}>
        <Bubble>Typing…</Bubble>
      </BubbleGroup>
    );

    rerender(
      <BubbleGroup items={[]}>
        <Bubble>Typing…</Bubble>
      </BubbleGroup>
    );

    expect(screen.queryByText('Previous message')).not.toBeInTheDocument();
    expect(screen.getByText('Typing…')).toBeInTheDocument();
  });

  it('applies the global config to bubbles and items, letting own props win', () => {
    render(
      <ConfigProvider bubble={{ size: 'lg', variant: 'muted' }}>
        <Bubble>Single</Bubble>
        <BubbleGroup items={[{ children: 'Inherited' }, { children: 'Own', size: 'xs', variant: 'ghost' }]} />
      </ConfigProvider>
    );

    for (const text of ['Single', 'Inherited']) {
      expect(screen.getByText(text)).toHaveClass('text-base');
      expect(screen.getByText(text).parentElement).toHaveAttribute('data-variant', 'muted');
    }

    expect(screen.getByText('Own')).toHaveClass('text-2xs');
    expect(screen.getByText('Own').parentElement).toHaveAttribute('data-variant', 'ghost');
  });
});
