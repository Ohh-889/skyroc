'use client';

import {
  ListContent,
  ListDescription,
  ListFooter,
  ListHeader,
  ListItem,
  ListRoot,
  ListTitle,
  Tag
} from '@skyroc/web-ui';
import Image from 'next/image';

const OFFICES = [
  {
    description: 'Shared desks and meeting rooms.',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80',
    name: 'Studio',
    seats: 24
  },
  {
    description: 'Quiet desks beside the window.',
    image: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=900&auto=format&fit=crop&q=80',
    name: 'Focus',
    seats: 8
  },
  {
    description: 'Open space for larger teams.',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900&auto=format&fit=crop&q=80',
    name: 'Open office',
    seats: 60
  }
];

const ListHeaderFooter = () => {
  return (
    <ListRoot className="grid w-full max-w-2xl grid-cols-3 max-sm:grid-cols-1">
      {OFFICES.map(office => (
        <ListItem
          key={office.name}
          variant="outline"
        >
          <ListHeader>
            <Image
              alt=""
              className="aspect-video w-full rounded-sm object-cover"
              height={180}
              src={office.image}
              width={320}
            />
          </ListHeader>

          <ListContent>
            <ListTitle>{office.name}</ListTitle>
            <ListDescription>{office.description}</ListDescription>
          </ListContent>

          <ListFooter>
            <span className="text-muted-foreground">Seats</span>
            <Tag size="sm">{office.seats}</Tag>
          </ListFooter>
        </ListItem>
      ))}
    </ListRoot>
  );
};

export default ListHeaderFooter;
