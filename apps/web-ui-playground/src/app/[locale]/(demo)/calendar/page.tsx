import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import CalendarDropdown from './modules/CalendarDropdown';
import CalendarMultipleMonths from './modules/CalendarMultipleMonths';
import CalendarRange from './modules/CalendarRange';
import CalendarSingle from './modules/CalendarSingle';
import CalendarWeekNumber from './modules/CalendarWeekNumber';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('calendar');
}

const CalendarPage = () => {
  return (
    <div className="flex-c gap-4">
      <Card
        split
        title="Single"
      >
        <CalendarSingle />
      </Card>

      <Card
        split
        title="Range"
      >
        <CalendarRange />
      </Card>

      <Card
        split
        title="Month & Year Dropdown"
      >
        <CalendarDropdown />
      </Card>

      <Card
        split
        title="Multiple Months"
      >
        <CalendarMultipleMonths />
      </Card>

      <Card
        split
        title="Week Number"
      >
        <CalendarWeekNumber />
      </Card>
    </div>
  );
};

export default CalendarPage;
