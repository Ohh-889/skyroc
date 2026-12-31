import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import AttachmentBasic from './modules/AttachmentBasic';
import AttachmentGroupDemo from './modules/AttachmentGroupDemo';
import AttachmentImage from './modules/AttachmentImage';
import AttachmentSize from './modules/AttachmentSize';
import AttachmentStates from './modules/AttachmentStates';
import AttachmentTriggerDemo from './modules/AttachmentTriggerDemo';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('attachment');
}

const AttachmentPage = () => {
  return (
    <div className="flex flex-col gap-4 [contain:inline-size]">
      <Card
        split
        title="Basic"
      >
        <AttachmentBasic />
      </Card>

      <Card
        split
        title="Image"
      >
        <AttachmentImage />
      </Card>

      <Card
        split
        title="States"
      >
        <AttachmentStates />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <AttachmentSize />
      </Card>

      <Card
        split
        title="Group"
      >
        <AttachmentGroupDemo />
      </Card>

      <Card
        split
        title="Trigger"
      >
        <AttachmentTriggerDemo />
      </Card>
    </div>
  );
};

export default AttachmentPage;
