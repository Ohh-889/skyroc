import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '../src/preset/button';
import { Input } from '../src/preset/input';
import { render, screen, setupUser } from './helpers/render';

describe('ButtonGroup', () => {
  it('groups related buttons with horizontal orientation by default', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <ButtonGroup
        ref={ref}
        aria-label="Pagination actions"
        className="custom-button-group"
      >
        <Button>Previous</Button>
        <Button>Next</Button>
      </ButtonGroup>
    );

    const group = screen.getByRole('group', { name: 'Pagination actions' });

    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute('data-slot', 'button-group');
    expect(group).toHaveAttribute('data-orientation', 'horizontal');
    expect(group).toHaveClass('custom-button-group');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });

  it('supports vertical groups with an accessible horizontal separator', () => {
    render(
      <ButtonGroup
        aria-label="Stacked actions"
        orientation="vertical"
      >
        <Button>Approve</Button>
        <ButtonGroupSeparator
          decorative={false}
          orientation="horizontal"
        />
        <Button>Reject</Button>
      </ButtonGroup>
    );

    const group = screen.getByRole('group', { name: 'Stacked actions' });

    expect(group).toHaveAttribute('data-orientation', 'vertical');
    expect(group).toHaveClass('flex-col');
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('renders static text and a decorative vertical separator by default', () => {
    const textRef = createRef<HTMLDivElement>();
    const separatorRef = createRef<HTMLDivElement>();

    render(
      <ButtonGroup aria-label="History">
        <ButtonGroupText
          ref={textRef}
          className="custom-text"
        >
          History
        </ButtonGroupText>
        <Button>Undo</Button>
        <ButtonGroupSeparator
          ref={separatorRef}
          className="custom-separator"
        />
        <Button>Redo</Button>
      </ButtonGroup>
    );

    expect(textRef.current).toBe(screen.getByText('History'));
    expect(textRef.current).toBeInstanceOf(HTMLDivElement);
    expect(textRef.current).toHaveAttribute('data-slot', 'button-group-text');
    expect(textRef.current).toHaveClass('custom-text');
    expect(separatorRef.current).toHaveAttribute('data-slot', 'button-group-separator');
    expect(separatorRef.current).toHaveAttribute('data-orientation', 'vertical');
    expect(separatorRef.current).toHaveClass('custom-separator');
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('uses the supplied label as the text element and preserves native keyboard navigation', async () => {
    const user = setupUser();

    render(
      <ButtonGroup aria-label="Search">
        <ButtonGroupText asChild>
          <label htmlFor="query">Keywords</label>
        </ButtonGroupText>
        <Input id="query" />
        <Button>Search</Button>
      </ButtonGroup>
    );

    const label = screen.getByText('Keywords');

    expect(label).toHaveAttribute('data-slot', 'button-group-text');

    await user.click(label);
    expect(screen.getByRole('textbox', { name: 'Keywords' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Search' })).toHaveFocus();
  });
});
