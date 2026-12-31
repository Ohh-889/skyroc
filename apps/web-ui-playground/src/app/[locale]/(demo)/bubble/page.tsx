import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import BubbleAlignment from './modules/BubbleAlignment';
import BubbleBasic from './modules/BubbleBasic';
import BubbleCollapsible from './modules/BubbleCollapsible';
import BubbleGroupDemo from './modules/BubbleGroupDemo';
import BubbleLinkButton from './modules/BubbleLinkButton';
import BubblePopover from './modules/BubblePopover';
import BubbleReactionsDemo from './modules/BubbleReactionsDemo';
import BubbleRichContent from './modules/BubbleRichContent';
import BubbleSize from './modules/BubbleSize';
import BubbleTooltip from './modules/BubbleTooltip';
import BubbleVariants from './modules/BubbleVariants';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('bubble');
}

const BubblePage = () => {
  return (
    <div className="grid grid-cols-1 gap-4 [contain:inline-size] lg:grid-cols-2">
      <Card
        split
        title="Basic"
      >
        <BubbleBasic />
      </Card>

      <Card
        split
        title="Group"
      >
        <BubbleGroupDemo />
      </Card>

      <Card
        split
        title="Variants"
      >
        <BubbleVariants />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <BubbleSize />
      </Card>

      <Card
        split
        title="Alignment"
      >
        <BubbleAlignment />
      </Card>

      <Card
        split
        title="Rich Content"
      >
        <BubbleRichContent />
      </Card>

      <Card
        split
        title="Links and Buttons"
      >
        <BubbleLinkButton />
      </Card>

      <Card
        split
        title="Reactions"
      >
        <BubbleReactionsDemo />
      </Card>

      <Card
        split
        title="Tooltip"
      >
        <BubbleTooltip />
      </Card>

      <Card
        split
        title="Popover"
      >
        <BubblePopover />
      </Card>

      <Card
        split
        className="lg:col-span-2"
        title="Collapsible"
      >
        <BubbleCollapsible />
      </Card>
    </div>
  );
};

export default BubblePage;
