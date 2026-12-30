'use client';

import CalendarUI from '../../components/calendar/CalendarUI';
import type { CalendarProps } from '../../components/calendar/types';
import { useComponentConfig } from '../config-provider/context';

const Calendar = (props: CalendarProps) => {
  const config = useComponentConfig('calendar');

  const mergedProps = {
    ...config,
    ...props
  } as CalendarProps;

  return <CalendarUI {...mergedProps} />;
};

export default Calendar;
