# Page patterns

Adapt these to the project's data fetching and routing. For spacing, hierarchy and wording, read `DESIGN.md` in the package.

## List page

```tsx
import { Alert, Button, ButtonIcon, DropdownMenu, Empty, Input, List, Pagination, Skeleton } from '@skyroc/web-ui';
import { Ellipsis, Plus, Search } from 'lucide-react';

interface Project {
  description: string;
  id: string;
  name: string;
}

interface ProjectListProps {
  error: boolean;
  loading: boolean;
  page: number;
  projects: Project[];
  search: string;
  total: number;
  onCreate: () => void;
  onDelete: (project: Project) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onSearchChange: (search: string) => void;
}

export const ProjectList = (props: ProjectListProps) => {
  const { error, loading, onCreate, onDelete, onPageChange, onRetry, onSearchChange, page, projects, search, total } =
    props;

  function renderResults() {
    if (loading) {
      return (
        <div className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="space-y-3">
          <Alert
            color="destructive"
            title="Couldn't load projects"
          />
          <Button
            variant="outline"
            onClick={onRetry}
          >
            Retry
          </Button>
        </div>
      );
    }

    if (projects.length === 0) {
      return search ? (
        <Empty title="No projects match your search">
          <Button
            variant="outline"
            onClick={() => onSearchChange('')}
          >
            Clear search
          </Button>
        </Empty>
      ) : (
        <Empty
          description="Create your first project to get started."
          title="No projects yet"
        >
          <Button onClick={onCreate}>Create project</Button>
        </Empty>
      );
    }

    return (
      <>
        <List
          items={projects.map(project => ({
            description: project.description,
            title: project.name,
            trailing: (
              <DropdownMenu items={[{ label: 'Delete', onSelect: () => onDelete(project) }]}>
                <ButtonIcon aria-label={`Actions for ${project.name}`}>
                  <Ellipsis />
                </ButtonIcon>
              </DropdownMenu>
            )
          }))}
        />
        <Pagination
          showEdges
          itemsPerPage={10}
          page={page}
          total={total}
          onPageChange={onPageChange}
        />
      </>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <Button
          leading={<Plus className="size-4" />}
          onClick={onCreate}
        >
          Create project
        </Button>
      </div>

      <div className="max-w-sm">
        <Input
          aria-label="Search projects"
          leading={<Search className="size-4" />}
          placeholder="Search projects"
          value={search}
          onChange={event => onSearchChange(event.target.value)}
        />
      </div>

      {renderResults()}
    </section>
  );
};
```

## Form in a dialog

The OK button is outside the form, so submit through the form instance. `preventDefault` keeps the dialog open when validation or the request fails.

```tsx
import { Button, Dialog, Form, FormField, Input, message, useForm } from '@skyroc/web-ui';
import { useState } from 'react';

interface Values {
  name: string;
}

interface RenameDialogProps {
  name: string;
  /** Resolves when the new name is saved. */
  onRename: (name: string) => Promise<void>;
}

export const RenameDialog = (props: RenameDialogProps) => {
  const { name, onRename } = props;

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form] = useForm<Values>();

  async function handleFinish(values: Values) {
    setSaving(true);

    try {
      await onRename(values.name);
      setOpen(false);
      message.success('Project renamed');
    } catch {
      message.error("Couldn't rename the project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      description="Everyone in the team sees the new name."
      okButtonProps={{ loading: saving }}
      okText="Rename"
      open={open}
      title="Rename project"
      trigger={<Button variant="outline">Rename</Button>}
      onOk={event => {
        event.preventDefault();
        form.submit();
      }}
      onOpenChange={setOpen}
    >
      <Form
        form={form}
        initialValues={{ name }}
        onFinish={values => handleFinish(values as Values)}
      >
        <FormField
          label="Name"
          name="name"
          rules={[{ message: 'Enter a name', required: true }]}
        >
          <Input />
        </FormField>
      </Form>
    </Dialog>
  );
};
```

`message` needs `<Sonner />` near the root of the app.

## Confirm a dangerous action

`type` only sets the icon. Set the button color through `okButtonProps`.

```tsx
import { AlertDialog, Button } from '@skyroc/web-ui';

interface DeleteProjectProps {
  onDelete: () => void;
}

export const DeleteProject = (props: DeleteProjectProps) => {
  const { onDelete } = props;

  return (
    <AlertDialog
      cancelText="Keep project"
      description="All files are removed. This cannot be undone."
      okButtonProps={{ color: 'destructive' }}
      okText="Delete project"
      title="Delete this project?"
      type="destructive"
      trigger={
        <Button
          color="destructive"
          variant="outline"
        >
          Delete
        </Button>
      }
      onOk={onDelete}
    />
  );
};
```

To open a dialog from a `DropdownMenu` item, set your own `open` state in `onSelect` and render the dialog outside the menu, without `trigger`.

## Settings

```tsx
import { Card, Switch, Tabs } from '@skyroc/web-ui';

interface NotificationSettingsProps {
  email: boolean;
  onEmailChange: (enabled: boolean) => void;
}

const NotificationSettings = (props: NotificationSettingsProps) => {
  const { email, onEmailChange } = props;

  return (
    <Card title="Email">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium">Weekly summary</p>
          <p className="text-muted-foreground">Sent every Monday morning.</p>
        </div>
        <Switch
          aria-label="Weekly summary"
          checked={email}
          onCheckedChange={onEmailChange}
        />
      </div>
    </Card>
  );
};

export const Settings = (props: NotificationSettingsProps) => (
  <Tabs
    defaultValue="notifications"
    listProps={{ 'aria-label': 'Settings' }}
    items={[
      { children: <NotificationSettings {...props} />, label: 'Notifications', value: 'notifications' },
      { children: <p>Profile settings</p>, label: 'Profile', value: 'profile' }
    ]}
  />
);
```

## Chat

The scroller needs a parent with a limited height, and every direct child is a `MessageScrollerItem`.

```tsx
import {
  Bubble,
  ChatMessage,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
  MessageScroller,
  MessageScrollerItem
} from '@skyroc/web-ui';
import { useState } from 'react';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface ChatProps {
  messages: Message[];
  onSend: (text: string) => void;
}

export const Chat = (props: ChatProps) => {
  const { messages, onSend } = props;

  const [text, setText] = useState('');

  function handleSend() {
    if (!text.trim()) return;

    onSend(text);
    setText('');
  }

  return (
    <div className="flex h-dvh flex-col gap-4 p-4">
      <div className="min-h-0 flex-1">
        <MessageScroller autoScroll>
          {messages.map(item => (
            <MessageScrollerItem
              key={item.id}
              messageId={item.id}
              scrollAnchor={item.role === 'user'}
            >
              <ChatMessage align={item.role === 'user' ? 'end' : 'start'}>
                <Bubble variant={item.role === 'user' ? 'default' : 'ghost'}>{item.text}</Bubble>
              </ChatMessage>
            </MessageScrollerItem>
          ))}
        </MessageScroller>
      </div>

      <InputGroup>
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Write a message"
          value={text}
          onChange={event => setText(event.target.value)}
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            className="ms-auto"
            onClick={handleSend}
          >
            Send
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
};
```
