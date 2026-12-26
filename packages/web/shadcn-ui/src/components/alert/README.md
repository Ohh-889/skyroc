# Alert

English | [简体中文](./README_zh.md)

Shows a short, persistent message in the page, such as an operation result or a system status. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Alert`**: pass `icon`, `title` and `description` and it renders the whole structure. Use this in most cases.
- **`AlertRoot` / `AlertWrapper` / `AlertTitle` / `AlertDescription`**: compose the parts yourself when you need full control over the markup.

## Usage

```tsx
import { Alert } from '@skyroc/web-ui';
import { CheckCircle2 } from 'lucide-react';

const Demo = () => (
  <Alert
    color="success"
    description="A receipt has been sent to your email address."
    icon={<CheckCircle2 />}
    title="Payment successful"
  />
);
```

### Variants

| Variant   | Appearance                                                                  |
| --------- | --------------------------------------------------------------------------- |
| `solid`   | Filled with the theme color                                                 |
| `pure`    | Page background, neutral border and text; only the icon uses the theme color |
| `outline` | Page background, colored border and text                                    |
| `soft`    | Light tinted background, no border                                          |
| `ghost`   | Light tinted background, colored border (default)                           |

### Closing

`Alert` has no built-in close button or open state. Put a button in `trailing` and control rendering yourself.

```tsx
import { Alert, ButtonIcon } from '@skyroc/web-ui';
import { X } from 'lucide-react';
import { useState } from 'react';

const Demo = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <Alert
      color="destructive"
      description="Please log in again."
      title="Session expired"
      trailing={
        <ButtonIcon
          aria-label="Close"
          variant="ghost"
          onClick={() => setVisible(false)}
        >
          <X />
        </ButtonIcon>
      }
    />
  );
};
```

### Styling

```tsx
<Alert
  classNames={{
    description: 'text-muted-foreground',
    root: 'rounded-none',
    title: 'font-bold'
  }}
  description="You can enable it in settings."
  title="New feature available"
  variant="pure"
/>
```

### Composing the parts

`size` is not shared through context, so pass it to each part separately. There is no icon part; place the icon directly inside `AlertRoot`.

```tsx
<AlertRoot
  color="info"
  size="lg"
>
  <Info className="shrink-0" />
  <AlertWrapper size="lg">
    <AlertTitle size="lg">Title</AlertTitle>
    <AlertDescription size="lg">Description</AlertDescription>
  </AlertWrapper>
</AlertRoot>
```

## API

### Alert

Also accepts native `div` attributes.

| Prop               | Type                                                                                                         | Default     | Description                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ----------- | -------------------------------------------------------- |
| `color`            | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'`       | `'primary'` | Theme color                                              |
| `variant`          | `'solid' \| 'pure' \| 'outline' \| 'soft' \| 'ghost'`                                                        | `'ghost'`   | Visual style                                             |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                              | `'md'`      | Font size and spacing                                    |
| `title`            | `ReactNode`                                                                                                  | -           | Title                                                    |
| `description`      | `ReactNode`                                                                                                  | -           | Text below the title                                     |
| `children`         | `ReactNode`                                                                                                  | -           | Extra content below the description                      |
| `icon`             | `ReactNode`                                                                                                  | -           | Icon before the content                                  |
| `leading`          | `ReactNode`                                                                                                  | -           | Content before the icon                                  |
| `trailing`         | `ReactNode`                                                                                                  | -           | Content at the end, such as a close button               |
| `className`        | `ClassValue`                                                                                                 | -           | Root class; replaces `classNames.root` when both are set |
| `classNames`       | `AlertClassNames`                                                                                            | -           | Class for each slot                                      |
| `wrapperProps`     | `AlertWrapperProps`                                                                                          | -           | Props passed to `AlertWrapper`                           |
| `titleProps`       | `AlertTitleProps`                                                                                            | -           | Props passed to `AlertTitle`                             |
| `descriptionProps` | `AlertDescriptionProps`                                                                                      | -           | Props passed to `AlertDescription`                       |

### Parts

All parts accept native `div` attributes plus `className` and `size`. `AlertRoot` also accepts `color` and `variant`.

### classNames slots

| Slot          | Element                                         |
| ------------- | ----------------------------------------------- |
| `root`        | Outer container                                 |
| `icon`        | Icon                                            |
| `wrapper`     | Container for title, description and `children` |
| `title`       | Title                                           |
| `description` | Description                                     |

## Notes

- `icon` must be a **single React element**. It is rendered through Radix `Slot`, so plain text or multiple nodes throw an error. `leading` and `trailing` have no such restriction.
- The `AlertClassNames` type also contains `close` and `action`, but no element uses them, so setting them has no effect.
- A `className` in `wrapperProps`, `titleProps` or `descriptionProps` replaces the matching `classNames` entry instead of merging with it.
- The root has `role="alert"`, which screen readers may announce immediately when the alert appears. For non-urgent messages, pass `role="status"`.
