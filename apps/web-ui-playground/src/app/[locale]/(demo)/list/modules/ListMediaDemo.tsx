'use client';

import {
  Avatar,
  Button,
  ListActions,
  ListContent,
  ListDescription,
  ListItem,
  ListMedia,
  ListRoot,
  ListTitle
} from '@skyroc/web-ui';
import { Plus, ShieldAlert } from 'lucide-react';
import Image from 'next/image';

const ListMediaDemo = () => {
  return (
    <ListRoot className="w-full max-w-md">
      <ListItem variant="outline">
        <ListMedia variant="icon">
          <ShieldAlert />
        </ListMedia>

        <ListContent>
          <ListTitle>Security Alert</ListTitle>
          <ListDescription>New login detected from unknown device.</ListDescription>
        </ListContent>

        <ListActions>
          <Button
            size="sm"
            variant="outline"
          >
            Review
          </Button>
        </ListActions>
      </ListItem>

      <ListItem variant="outline">
        <ListMedia>
          <Avatar
            alt=""
            fallback="AL"
            src="https://i.pravatar.cc/150?u=alice"
          />
        </ListMedia>

        <ListContent>
          <ListTitle>Alice</ListTitle>
          <ListDescription>Last seen 5 months ago</ListDescription>
        </ListContent>

        <ListActions>
          <Button
            aria-label="Invite Alice"
            shape="circle"
            size="sm"
            variant="outline"
          >
            <Plus />
          </Button>
        </ListActions>
      </ListItem>

      <ListItem variant="outline">
        <ListMedia variant="image">
          <Image
            alt=""
            height={40}
            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80"
            width={40}
          />
        </ListMedia>

        <ListContent>
          <ListTitle>Midnight City Lights</ListTitle>
          <ListDescription>Neon Dreams</ListDescription>
        </ListContent>

        <ListContent>
          <ListDescription>3:45</ListDescription>
        </ListContent>
      </ListItem>
    </ListRoot>
  );
};

export default ListMediaDemo;
