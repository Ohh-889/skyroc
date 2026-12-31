import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import EmptyActions from './modules/EmptyActions';
import EmptyBasic from './modules/EmptyBasic';
import EmptyIcon from './modules/EmptyIcon';
import EmptySize from './modules/EmptySize';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('empty');
}

const EmptyPage = () => {
  return (
    <div className="flex-c gap-4">
      <Card
        split
        title="Basic"
      >
        <EmptyBasic />
      </Card>

      <Card
        split
        title="Media"
      >
        <EmptyIcon />
      </Card>

      <Card
        split
        title="Actions"
      >
        <EmptyActions />
      </Card>

      <Card
        split
        title="Size"
      >
        <EmptySize />
      </Card>
    </div>
  );
};

export default EmptyPage;
