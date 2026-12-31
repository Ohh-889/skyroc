import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import InputGroupAffix from './modules/InputGroupAffix';
import InputGroupIcon from './modules/InputGroupIcon';
import InputGroupSize from './modules/InputGroupSize';
import InputGroupToolbar from './modules/InputGroupToolbar';
import InputGroupWithButton from './modules/InputGroupWithButton';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('input-group');
}

const InputGroupPage = () => {
  return (
    <div className="flex-c gap-4">
      <Card
        split
        title="Icon"
      >
        <InputGroupIcon />
      </Card>

      <Card
        split
        title="Text"
      >
        <InputGroupAffix />
      </Card>

      <Card
        split
        title="Button"
      >
        <InputGroupWithButton />
      </Card>

      <Card
        split
        title="Textarea Toolbar"
      >
        <InputGroupToolbar />
      </Card>

      <Card
        split
        title="Size"
      >
        <InputGroupSize />
      </Card>
    </div>
  );
};

export default InputGroupPage;
