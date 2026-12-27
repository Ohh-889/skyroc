import { act, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock, CodeBlockLine } from '../src/preset/code-block';
import { ConfigProvider } from '../src/preset/config-provider';
import { render, screen } from './helpers/render';

function mockClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
}

describe('CodeBlock', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the title and actions in a header, and the footer below', () => {
    const { container } = render(
      <CodeBlock
        actions={<button type="button">Wrap</button>}
        classNames={{ title: 'custom-title' }}
        code="const a = 1;"
        footer="1 line"
        title="index.ts"
      />
    );

    const header = container.querySelector('[data-slot="code-block-header"]');

    expect(header).toContainElement(screen.getByRole('button', { name: 'Wrap' }));
    expect(header).toContainElement(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByText('index.ts')).toHaveClass('custom-title');
    expect(screen.getByText('const a = 1;').closest('pre')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByText('1 line')).toHaveAttribute('data-slot', 'code-block-footer');
  });

  it('puts the actions directly in the root when there is no title', () => {
    const { container } = render(<CodeBlock code="ls" />);

    expect(container.querySelector('[data-slot="code-block-header"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="code-block-actions"]')?.parentElement).toHaveAttribute(
      'data-slot',
      'code-block-root'
    );
  });

  it('hides the copy button when it is turned off or there is no code', () => {
    render(
      <>
        <CodeBlock
          code="ls"
          copyable={false}
        />
        <CodeBlock>
          <CodeBlockLine>pwd</CodeBlockLine>
        </CodeBlock>
      </>
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('splits code into numbered lines from startLine, keeping blank lines', () => {
    const { container } = render(
      <CodeBlock
        code={'a\n\nb\n'}
        lineNumbers
        startLine={10}
      />
    );

    const lines = [...container.querySelectorAll('[data-slot="code-block-line"]')];

    expect(lines.map(line => line.textContent)).toEqual(['a', '\n', 'b']);
    expect(container.querySelector('pre')).toHaveStyle({ counterReset: 'line 9' });
  });

  it('renders line children in place of the code', () => {
    render(
      <CodeBlock code="new">
        <CodeBlockLine variant="removed">old line</CodeBlockLine>
        <CodeBlockLine variant="added">{0}</CodeBlockLine>
      </CodeBlock>
    );

    expect(screen.getByText('old line').parentElement).toHaveAttribute('data-variant', 'removed');
    expect(screen.getByText('0').parentElement).toHaveAttribute('data-variant', 'added');
    expect(screen.queryByText('new')).not.toBeInTheDocument();
  });

  it('copies the code and announces it', async () => {
    const writeText = vi.fn(async () => {});
    mockClipboard(writeText);

    render(<CodeBlock code="pnpm install" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

    expect(await screen.findByRole('button', { name: 'Copied' })).toHaveAttribute('data-copied', 'true');
    expect(screen.getByText('Copied')).toHaveAttribute('aria-live', 'polite');
    expect(writeText).toHaveBeenCalledWith('pnpm install');
    expect(await screen.findByRole('button', { name: 'Copy' }, { timeout: 3000 })).toBeInTheDocument();
  });

  it('stays in the copy state when the clipboard rejects', async () => {
    const writeText = vi.fn(async () => {
      throw new Error('denied');
    });
    mockClipboard(writeText);

    render(<CodeBlock code="ls" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'Copy' })).not.toHaveAttribute('data-copied');
  });

  it('highlights a supported language, keeping the text and blank lines', async () => {
    const { container, rerender } = render(
      <CodeBlock
        code={'const a = 1;\n\n/* one'}
        language="ts"
      />
    );

    function getLines() {
      return [...container.querySelectorAll('[data-slot="code-block-line"]')].map(line => line.textContent);
    }

    expect(getLines()).toEqual(['const a = 1;', '\n', '/* one']);
    await waitFor(() => expect(screen.getByText('const')).toHaveClass('text-(--shiki-light)'), { timeout: 5000 });
    expect(getLines()).toEqual(['const a = 1;', '\n', '/* one']);

    // The appended line continues the open comment, so it stays a single token.
    // 追加的行仍在未闭合的注释里，因此还是一个 token
    rerender(
      <CodeBlock
        code={'const a = 1;\n\n/* one\nconst two */'}
        language="ts"
      />
    );

    expect(getLines()).toEqual(['const a = 1;', '\n', '/* one', 'const two */']);
    expect(screen.getByText('const two */')).toHaveClass('text-(--shiki-light)');
  });

  it('colors ANSI output without showing the escape codes', async () => {
    render(
      <CodeBlock
        code={'\u001B[32mPASS\u001B[0m 8 tests'}
        language="ansi"
      />
    );

    expect(await screen.findByText('PASS', {}, { timeout: 5000 })).toHaveClass('text-(--shiki-light)');
  });

  it('shows plain text for an unsupported language', async () => {
    const { container } = render(
      <CodeBlock
        code="a b"
        language="constructor"
      />
    );

    await act(async () => {});
    expect(container.querySelector('code')).toHaveTextContent('a b');
    expect(container.querySelector('[style*="--shiki"]')).not.toBeInTheDocument();
  });

  it('applies the global config, letting own props win', () => {
    const { container } = render(
      <ConfigProvider codeBlock={{ size: 'xs', wrap: true }}>
        <CodeBlock code="a" />
        <CodeBlock
          code="b"
          size="lg"
          wrap={false}
        />
      </ConfigProvider>
    );

    const [first, second] = container.querySelectorAll('[data-slot="code-block-root"]');

    expect(first).toHaveClass('text-2xs');
    expect(first?.querySelector('pre')).toHaveAttribute('data-wrap', 'true');
    expect(second).toHaveClass('text-base');
    expect(second?.querySelector('pre')).not.toHaveAttribute('data-wrap');
  });
});
