import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import ChatMessageActions from './modules/ChatMessageActions';
import ChatMessageAttachment from './modules/ChatMessageAttachment';
import ChatMessageAvatarDemo from './modules/ChatMessageAvatarDemo';
import ChatMessageBasic from './modules/ChatMessageBasic';
import ChatMessageGroupDemo from './modules/ChatMessageGroupDemo';
import ChatMessageHeaderFooterDemo from './modules/ChatMessageHeaderFooterDemo';
import ChatMessageSize from './modules/ChatMessageSize';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('chat-message');
}

const ChatMessagePage = () => {
  return (
    <div className="grid grid-cols-1 gap-4 [contain:inline-size] lg:grid-cols-2">
      <Card
        split
        title="Basic"
      >
        <ChatMessageBasic />
      </Card>

      <Card
        split
        title="Avatar"
      >
        <ChatMessageAvatarDemo />
      </Card>

      <Card
        split
        title="Group"
      >
        <ChatMessageGroupDemo />
      </Card>

      <Card
        split
        title="Header and Footer"
      >
        <ChatMessageHeaderFooterDemo />
      </Card>

      <Card
        split
        title="Actions"
      >
        <ChatMessageActions />
      </Card>

      <Card
        split
        title="Attachment"
      >
        <ChatMessageAttachment />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <ChatMessageSize />
      </Card>
    </div>
  );
};

export default ChatMessagePage;
