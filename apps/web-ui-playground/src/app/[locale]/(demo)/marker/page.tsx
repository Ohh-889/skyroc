import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import MarkerBasic from './modules/MarkerBasic';
import MarkerLinkButton from './modules/MarkerLinkButton';
import MarkerSize from './modules/MarkerSize';
import MarkerVariants from './modules/MarkerVariants';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('marker');
}

const MarkerPage = () => {
  return (
    <div className="grid grid-cols-1 gap-4 [contain:inline-size] lg:grid-cols-2">
      <Card
        split
        title="Basic"
      >
        <MarkerBasic />
      </Card>

      <Card
        split
        title="Variants"
      >
        <MarkerVariants />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <MarkerSize />
      </Card>

      <Card
        split
        title="Links and Buttons"
      >
        <MarkerLinkButton />
      </Card>
    </div>
  );
};

export default MarkerPage;
