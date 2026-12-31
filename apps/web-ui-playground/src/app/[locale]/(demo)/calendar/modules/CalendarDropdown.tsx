'use client';

import { Calendar } from '@skyroc/web-ui';
import { useState } from 'react';

const CalendarDropdown = () => {
  const [date, setDate] = useState<Date | undefined>(new Date(2000, 5, 15));

  return (
    <Calendar
      captionLayout="dropdown"
      className="rounded-md border"
      defaultMonth={date}
      endMonth={new Date(2030, 11)}
      mode="single"
      selected={date}
      startMonth={new Date(1980, 0)}
      onSelect={setDate}
    />
  );
};

export default CalendarDropdown;
