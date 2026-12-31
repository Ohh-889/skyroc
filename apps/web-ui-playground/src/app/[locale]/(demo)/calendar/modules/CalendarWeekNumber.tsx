'use client';

import { Calendar } from '@skyroc/web-ui';
import { useState } from 'react';

const CalendarWeekNumber = () => {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 0, 12));

  return (
    <Calendar
      showWeekNumber
      className="rounded-md border"
      defaultMonth={date}
      mode="single"
      selected={date}
      onSelect={setDate}
    />
  );
};

export default CalendarWeekNumber;
