import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import MessageScrollerAnchoring from './modules/MessageScrollerAnchoring';
import MessageScrollerAnimation from './modules/MessageScrollerAnimation';
import MessageScrollerBasic from './modules/MessageScrollerBasic';
import MessageScrollerCommands from './modules/MessageScrollerCommands';
import MessageScrollerGroupChat from './modules/MessageScrollerGroupChat';
import MessageScrollerLoadHistory from './modules/MessageScrollerLoadHistory';
import MessageScrollerOpeningPosition from './modules/MessageScrollerOpeningPosition';
import MessageScrollerPreviousContext from './modules/MessageScrollerPreviousContext';
import MessageScrollerScrollable from './modules/MessageScrollerScrollable';
import MessageScrollerStreaming from './modules/MessageScrollerStreaming';
import MessageScrollerVisibility from './modules/MessageScrollerVisibility';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('message-scroller');
}

const MessageScrollerPage = () => {
  return (
    <div className="grid grid-cols-1 gap-4 [contain:inline-size] lg:grid-cols-2">
      <Card
        split
        title="Basic"
      >
        <MessageScrollerBasic />
      </Card>

      <Card
        split
        title="Anchoring Turns"
      >
        <MessageScrollerAnchoring />
      </Card>

      <Card
        split
        title="Group Chat"
      >
        <MessageScrollerGroupChat />
      </Card>

      <Card
        split
        title="Keeping Context Visible"
      >
        <MessageScrollerPreviousContext />
      </Card>

      <Card
        split
        title="Streaming"
      >
        <MessageScrollerStreaming />
      </Card>

      <Card
        split
        title="Opening Position"
      >
        <MessageScrollerOpeningPosition />
      </Card>

      <Card
        split
        title="Load History"
      >
        <MessageScrollerLoadHistory />
      </Card>

      <Card
        split
        title="Animation"
      >
        <MessageScrollerAnimation />
      </Card>

      <Card
        split
        title="Commands"
      >
        <MessageScrollerCommands />
      </Card>

      <Card
        split
        title="Transcript Outline"
      >
        <MessageScrollerVisibility />
      </Card>

      <Card
        split
        title="Scroll Status"
      >
        <MessageScrollerScrollable />
      </Card>
    </div>
  );
};

export default MessageScrollerPage;
