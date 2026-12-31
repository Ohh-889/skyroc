'use client';

import { Avatar, AvatarGroup, AvatarGroupCount, Popover, ScrollArea } from '@skyroc/web-ui';

const sizes = ['sm', 'md', 'lg'] as const;

const users = [
  { name: 'Alice', src: 'https://i.pravatar.cc/150?u=alice' },
  { name: 'Bob', src: 'https://i.pravatar.cc/150?u=bob' },
  { name: 'Charlie', src: 'https://i.pravatar.cc/150?u=charlie' },
  { name: 'Diana', src: 'https://i.pravatar.cc/150?u=diana' },
  { name: 'Ethan', src: 'https://i.pravatar.cc/150?u=ethan' },
  { name: 'Fiona', src: 'https://i.pravatar.cc/150?u=fiona' },
  { name: 'George', src: 'https://i.pravatar.cc/150?u=george' },
  { name: 'Hannah', src: 'https://i.pravatar.cc/150?u=hannah' },
  { name: 'Ivan', src: 'https://i.pravatar.cc/150?u=ivan' }
];

const maxVisible = 4;

const AvatarGroupDemo = () => {
  return (
    <div className="flex flex-col gap-4">
      {sizes.map(size => (
        <AvatarGroup
          key={size}
          size={size}
        >
          {users.slice(0, maxVisible).map(user => (
            <Avatar
              alt={user.name}
              fallback={user.name.slice(0, 2).toUpperCase()}
              key={user.name}
              src={user.src}
            />
          ))}

          <Popover
            title="All members"
            trigger={
              <AvatarGroupCount asChild>
                <button
                  aria-label={`View all ${users.length} members`}
                  type="button"
                >
                  +{users.length - maxVisible}
                </button>
              </AvatarGroupCount>
            }
          >
            <ScrollArea
              className="-me-3"
              classNames={{ viewport: 'max-h-64' }}
              size="xs"
            >
              <ul className="flex w-48 flex-col gap-3 pe-3">
                {users.map(user => (
                  <li
                    className="flex items-center gap-2"
                    key={user.name}
                  >
                    <Avatar
                      alt=""
                      fallback={user.name.slice(0, 2).toUpperCase()}
                      size="sm"
                      src={user.src}
                    />
                    {user.name}
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </Popover>
        </AvatarGroup>
      ))}
    </div>
  );
};

export default AvatarGroupDemo;
