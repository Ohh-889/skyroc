import { Card } from '@skyroc/web-ui';
import type { Metadata } from 'next';
import { generateComponentMetadata } from '../components-meta';
import ListHeaderFooter from './modules/ListHeaderFooter';
import ListLink from './modules/ListLink';
import ListMediaDemo from './modules/ListMediaDemo';
import ListSize from './modules/ListSize';
import ListVariants from './modules/ListVariants';
import ListWithIcons from './modules/ListWithIcons';

export async function generateMetadata(): Promise<Metadata> {
  return await generateComponentMetadata('list');
}

const ListPage = () => {
  return (
    <div className="flex flex-col gap-4">
      <Card
        split
        title="With Icons"
      >
        <ListWithIcons />
      </Card>

      <Card
        split
        title="Variants"
      >
        <ListVariants />
      </Card>

      <Card
        split
        title="Media"
      >
        <ListMediaDemo />
      </Card>

      <Card
        split
        title="Links"
      >
        <ListLink />
      </Card>

      <Card
        split
        title="Sizes"
      >
        <ListSize />
      </Card>

      <Card
        split
        title="Header and Footer"
      >
        <ListHeaderFooter />
      </Card>
    </div>
  );
};

export default ListPage;
