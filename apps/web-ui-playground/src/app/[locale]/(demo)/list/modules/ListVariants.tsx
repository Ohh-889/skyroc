'use client';

import { Button, ListActions, ListContent, ListDescription, ListItem, ListRoot, ListTitle } from '@skyroc/web-ui';

const VARIANTS = [
  { description: 'Padding and hover styles, without a border or background.', title: 'Plain', variant: 'plain' },
  { description: 'A visible border around the item.', title: 'Outline', variant: 'outline' },
  { description: 'A subtle background for secondary content.', title: 'Muted', variant: 'muted' }
] as const;

const ListVariants = () => {
  return (
    <ListRoot className="w-full max-w-md">
      {VARIANTS.map(item => (
        <ListItem
          key={item.variant}
          variant={item.variant}
        >
          <ListContent>
            <ListTitle>{item.title}</ListTitle>
            <ListDescription>{item.description}</ListDescription>
          </ListContent>

          <ListActions>
            <Button
              size="sm"
              variant="outline"
            >
              Open
            </Button>
          </ListActions>
        </ListItem>
      ))}
    </ListRoot>
  );
};

export default ListVariants;
