import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import ComboboxControlled from './modules/ComboboxControlled';
import ComboboxDemo from './modules/ComboboxDemo';
import ComboboxGroup from './modules/ComboboxGroup';
import ComboboxLeading from './modules/ComboboxLeading';
import ComboboxSize from './modules/ComboboxSize';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('combobox');
}

const ComboboxPage = () => {
  return (
    <div className="flex-c gap-4">
      <Card
        split
        title="Basic"
      >
        <ComboboxDemo />
      </Card>

      <Card
        split
        title="Controlled"
      >
        <ComboboxControlled />
      </Card>

      <Card
        split
        title="Group"
      >
        <ComboboxGroup />
      </Card>

      <Card
        split
        title="Leading"
      >
        <ComboboxLeading />
      </Card>

      <Card
        split
        title="Size"
      >
        <ComboboxSize />
      </Card>
    </div>
  );
};

export default ComboboxPage;
