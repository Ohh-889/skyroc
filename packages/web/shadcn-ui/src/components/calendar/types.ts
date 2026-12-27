import type { DayButtonProps, DayPickerProps } from 'react-day-picker';
import type { ThemeSize } from '../../types/shared';
import type { ButtonProps } from '../button';

/**
 * Props for the Calendar component. A styled `react-day-picker` calendar supporting single, multiple and range
 * selection, dropdown captions, week numbers and RTL. All `DayPicker` props are accepted; each `classNames` entry
 * replaces the built-in styles of that part.
 *
 * @example
 *   ```tsx
 *   const [date, setDate] = useState<Date>();
 *
 *   <Calendar mode="single" selected={date} onSelect={setDate} />;
 *   ```;
 *
 * @example
 *   ```tsx
 *   // Range with month / year dropdowns
 *   <Calendar
 *     mode="range"
 *     captionLayout="dropdown"
 *     numberOfMonths={2}
 *     selected={range}
 *     onSelect={setRange}
 *   />;
 *   ```;
 */
export type CalendarProps = DayPickerProps & {
  /**
   * Button variant used for the previous / next month buttons.
   *
   * @default 'ghost'
   */
  buttonVariant?: ButtonProps['variant'];
  /** Size of the calendar: controls the cell size, text size and padding. */
  size?: ThemeSize;
};

/** Props for the CalendarDayButton component. The button rendered for each day; use it when overriding `components`. */
export type CalendarDayButtonProps = DayButtonProps;
