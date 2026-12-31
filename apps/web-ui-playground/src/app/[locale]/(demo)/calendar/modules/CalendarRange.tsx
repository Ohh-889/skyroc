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

const CalendarRange = () => {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 0, 12),
    to: new Date(2026, 0, 18)
  });

  return (
    <Calendar
      className="rounded-md border"
      defaultMonth={range?.from}
      mode="range"
      selected={range}
      onSelect={setRange}
    />
  );
};

export default CalendarRange;
