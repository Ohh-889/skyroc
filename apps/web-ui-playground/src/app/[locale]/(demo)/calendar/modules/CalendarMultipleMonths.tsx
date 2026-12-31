'use client';

import { Calendar } from '@skyroc/web-ui';
import { useState } from 'react';

/** Shape used by the range mode of the calendar. */
interface DateRange {
  /** First day of the range. */
  from: Date | undefined;
  /** Last day of the range, empty until the second click. */
  to?: Date;
}

const CalendarMultipleMonths = () => {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 0, 25),
    to: new Date(2026, 1, 6)
  });

  return (
    <Calendar
      className="rounded-md border"
      defaultMonth={range?.from}
      mode="range"
      numberOfMonths={2}
      selected={range}
      onSelect={setRange}
    />
  );
};

export default CalendarMultipleMonths;
