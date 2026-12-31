'use client';

import { ListActions, ListContent, ListDescription, ListItem, ListRoot, ListTitle } from '@skyroc/web-ui';
import { ChevronRight, ExternalLink } from 'lucide-react';

const ListLink = () => {
  return (
    <ListRoot className="w-full max-w-md">
      <li>
        <ListItem
          asChild
          variant="plain"
        >
          <a href="#documentation">
            <ListContent>
              <ListTitle>Visit our documentation</ListTitle>
              <ListDescription>Learn how to get started with our components.</ListDescription>
            </ListContent>

            <ListActions>
              <ChevronRight className="size-4" />
            </ListActions>
          </a>
        </ListItem>
      </li>

      <li>
        <ListItem
          asChild
          variant="outline"
        >
          <a
            href="https://github.com/Ohh-889/skyroc"
            rel="noreferrer"
            target="_blank"
          >
            <ListContent>
              <ListTitle>External resource</ListTitle>
              <ListDescription>Opens in a new tab.</ListDescription>
            </ListContent>

            <ListActions>
              <ExternalLink className="size-4" />
            </ListActions>
          </a>
        </ListItem>
      </li>
    </ListRoot>
  );
};

export default ListLink;
