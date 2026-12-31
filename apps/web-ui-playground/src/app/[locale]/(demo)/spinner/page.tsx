import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import SpinnerBasic from './modules/SpinnerBasic';
import SpinnerButton from './modules/SpinnerButton';
import SpinnerColor from './modules/SpinnerColor';
import SpinnerSize from './modules/SpinnerSize';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('spinner');
}

const SpinnerPage = () => {
  return (
    <div className="flex-c gap-4">
      <Card
        split
        title="Basic"
      >
        <SpinnerBasic />
      </Card>

      <Card
        split
        title="Size"
      >
        <SpinnerSize />
      </Card>

      <Card
        split
        title="Color"
      >
        <SpinnerColor />
      </Card>

      <Card
        split
        title="In Button"
      >
        <SpinnerButton />
      </Card>
    </div>
  );
};

export default SpinnerPage;
