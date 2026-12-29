import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Bubble } from '../src/preset/bubble';
import {
  ChatMessage,
  ChatMessageAvatar,
  ChatMessageContent,
  ChatMessageGroup,
  ChatMessageRoot
} from '../src/preset/chat-message';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen } from './helpers/render';

function slot(container: HTMLElement, name: string) {
  return container.querySelector(`[data-slot="chat-message-${name}"]`);
}

describe('ChatMessage', () => {
  it('renders only the content by default', () => {
    const ref = createRef<HTMLDivElement>();

    const { container } = render(
      <ChatMessage ref={ref}>
        <Bubble>Hello</Bubble>
      </ChatMessage>
    );

    expect(ref.current).toHaveAttribute('data-slot', 'chat-message-root');
    expect(ref.current).toHaveAttribute('data-align', 'start');
    expect(slot(container, 'content')).toContainElement(screen.getByText('Hello'));
    expect(slot(container, 'avatar')).not.toBeInTheDocument();
    expect(slot(container, 'header')).not.toBeInTheDocument();
    expect(slot(container, 'footer')).not.toBeInTheDocument();
  });

  it('renders the header, children and footer in order with class names and part props', () => {
    const { container } = render(
      <ChatMessage
        align="end"
        avatar="A"
        className="custom-root"
        classNames={{ avatar: 'custom-avatar', content: 'custom-content', root: 'configured-root' }}
        footer="Read"
        footerProps={{ role: 'status' }}
        header="Alice"
      >
        <Bubble>Hello</Bubble>
      </ChatMessage>
    );

    expect(slot(container, 'root')).toHaveAttribute('data-align', 'end');
    expect(slot(container, 'root')).toHaveClass('custom-root');
    expect(slot(container, 'root')).not.toHaveClass('configured-root');
    expect(slot(container, 'avatar')).toHaveClass('custom-avatar');
    expect(slot(container, 'content')).toHaveClass('custom-content');
    expect(Array.from(slot(container, 'content')!.children, child => child.textContent)).toEqual([
      'Alice',
      'Hello',
      'Read'
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('Read');
  });

  it.each([null, false])('keeps an empty avatar column when avatar is %s', avatar => {
    const { container } = render(<ChatMessage avatar={avatar}>Hello</ChatMessage>);

    expect(slot(container, 'avatar')).toBeEmptyDOMElement();
  });

  it('composes the parts by hand', () => {
    const { container } = render(
      <ChatMessageRoot size="lg">
        <ChatMessageAvatar>B</ChatMessageAvatar>
        <ChatMessageContent>Composed</ChatMessageContent>
      </ChatMessageRoot>
    );

    expect(slot(container, 'root')).toHaveClass('text-sm');
    expect(screen.getByText('Composed')).toHaveAttribute('data-slot', 'chat-message-content');
  });
});

describe('ChatMessageGroup', () => {
  it('renders items before children and applies the global config, letting own props win', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <ConfigProvider chatMessage={{ size: 'xl' }}>
        <ChatMessageGroup
          ref={ref}
          items={[
            { children: 'First', key: 'first' },
            { children: 'Second', size: 'lg' }
          ]}
        >
          <ChatMessage>Third</ChatMessage>
        </ChatMessageGroup>
      </ConfigProvider>
    );

    const [first, second, third] = Array.from(ref.current!.children);

    expect(first).toHaveTextContent('First');
    expect(first).toHaveClass('text-base');
    expect(second).toHaveTextContent('Second');
    expect(second).toHaveClass('text-sm');
    expect(third).toHaveTextContent('Third');
    expect(third).toHaveClass('text-base');
  });
});
