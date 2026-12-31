import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import CodeBlockActionsDemo from './modules/CodeBlockActionsDemo';
import CodeBlockBasic from './modules/CodeBlockBasic';
import CodeBlockDiff from './modules/CodeBlockDiff';
import CodeBlockFloating from './modules/CodeBlockFloating';
import CodeBlockLineNumbers from './modules/CodeBlockLineNumbers';
import CodeBlockShowMore from './modules/CodeBlockShowMore';
import CodeBlockSize from './modules/CodeBlockSize';
import CodeBlockTerminal from './modules/CodeBlockTerminal';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('code-block');
}

const CodeBlockPage = () => {
  return (
    <div className="flex flex-col gap-4 [contain:inline-size]">
      <Card
        split
        title="Basic"
      >
        <CodeBlockBasic />
      </Card>

      <Card
        split
        title="Floating Actions"
      >
        <CodeBlockFloating />
      </Card>

      <Card
        split
        title="Line Numbers"
      >
        <CodeBlockLineNumbers />
      </Card>

      <Card
        split
        title="Actions"
      >
        <CodeBlockActionsDemo />
      </Card>

      <Card
        split
        title="Diff"
      >
        <CodeBlockDiff />
      </Card>

      <Card
        split
        title="Terminal Output"
      >
        <CodeBlockTerminal />
      </Card>

      <Card
        split
        title="Show More"
      >
        <CodeBlockShowMore />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <CodeBlockSize />
      </Card>
    </div>
  );
};

export default CodeBlockPage;
