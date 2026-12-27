import { zhCN } from 'react-day-picker/locale';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from '../src/preset/calendar';
import { render, screen, setupUser } from './helpers/render';

const MONTH = new Date(2026, 0, 1);

describe('Calendar', () => {
  it('selects a single day and marks it as selected', async () => {
    const user = setupUser();
    const onSelect = vi.fn();

    const { container } = render(
      <Calendar
        defaultMonth={MONTH}
        mode="single"
        size="lg"
        onSelect={onSelect}
      />
    );

    expect(container.querySelector('[data-slot="calendar"]')).toHaveClass('[--cell-size:2.25rem]');

    await user.click(screen.getByRole('button', { name: /January 15th, 2026/ }));

    const [selected] = onSelect.mock.calls.at(-1)!;

    expect(selected).toBeInstanceOf(Date);
    expect((selected as Date).getDate()).toBe(15);
  });

  it('flags range start, middle and end on the day buttons', () => {
    render(
      <Calendar
        defaultMonth={MONTH}
        mode="range"
        selected={{ from: new Date(2026, 0, 10), to: new Date(2026, 0, 12) }}
      />
    );

    expect(screen.getByRole('button', { name: /January 10th, 2026/ })).toHaveAttribute('data-range-start', 'true');
    expect(screen.getByRole('button', { name: /January 11th, 2026/ })).toHaveAttribute('data-range-middle', 'true');
    expect(screen.getByRole('button', { name: /January 12th, 2026/ })).toHaveAttribute('data-range-end', 'true');
  });

  it('lets the day text follow the calendar size instead of the Button default', () => {
    render(
      <Calendar
        defaultMonth={MONTH}
        mode="single"
        size="2xl"
      />
    );

    const day = screen.getByRole('button', { name: /January 15th, 2026/ });

    expect(day).toHaveClass('text-[1em]', 'leading-none');
    expect(day).not.toHaveClass('text-sm');
  });

  it('translates the month dropdown with locale', () => {
    const { container } = render(
      <Calendar
        captionLayout="dropdown-months"
        defaultMonth={MONTH}
        locale={zhCN}
      />
    );

    expect(container.querySelector('select option')).toHaveTextContent('1月');
  });

  it('lets DayPicker flip the nav chevrons when dir is given, and falls back to CSS otherwise', () => {
    const { container, rerender } = render(<Calendar defaultMonth={MONTH} />);

    const chevrons = () => Array.from(container.querySelectorAll('.rdp-nav svg'));

    expect(chevrons().every(svg => svg.getAttribute('class')?.includes('rtl:rotate-180'))).toBe(true);

    rerender(
      <Calendar
        defaultMonth={MONTH}
        dir="rtl"
      />
    );

    expect(chevrons().some(svg => svg.getAttribute('class')?.includes('rtl:rotate-180'))).toBe(false);
  });
});
