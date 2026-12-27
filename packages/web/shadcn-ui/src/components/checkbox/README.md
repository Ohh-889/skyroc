# Checkbox

English | [简体中文](./README_zh.md)

Lets users select one or more options, or turn a single option on or off. Built on [Radix UI Checkbox](https://www.radix-ui.com/primitives/docs/components/checkbox) and styled with `tailwind-variants`.

- **`Checkbox`**: a single checkbox with an optional label.
- **`CheckboxGroup`**: renders several checkboxes from `items` and manages the selected values.
- **`CheckboxCard` / `CheckboxGroupCard`**: card versions of the two above, with an icon and a description.
- **`CheckboxRoot` / `CheckboxControl` / `CheckboxIndicator`**: compose the parts yourself when you need full control over the structure.

## Usage

```tsx
import type { CheckedState } from '@skyroc/web-ui';
import { Checkbox } from '@skyroc/web-ui';
import { useState } from 'react';

const Demo = () => {
  const [checked, setChecked] = useState<CheckedState>(false);

  return (
    <Checkbox
      checked={checked}
      onCheckedChange={setChecked}
    >
      Accept the terms
    </Checkbox>
  );
};
```

`children` is rendered as a label linked to the checkbox. Without it, set `aria-label`. Use `defaultChecked` if you do not need to control the state.

### Group

`value` is an array of the selected values, and `onValueChange` receives the full new array. Each item also accepts `Checkbox` props, which override those of the group.

```tsx
const [value, setValue] = useState(['read']);

<CheckboxGroup
  orientation="vertical"
  value={value}
  items={[
    { label: 'Read', value: 'read' },
    { label: 'Write', value: 'write' },
    { disabled: true, label: 'Delete', value: 'delete' }
  ]}
  onValueChange={setValue}
/>;
```

### Select all

Set `checked` to `'indeterminate'` when only some options are selected. Clicking an indeterminate checkbox checks it.

```tsx
const allChecked = value.length === items.length;

<Checkbox
  checked={allChecked || (value.length > 0 && 'indeterminate')}
  onCheckedChange={checked => setValue(checked === true ? items.map(item => item.value) : [])}
>
  Select all
</Checkbox>

<CheckboxGroup
  items={items}
  value={value}
  onValueChange={setValue}
/>
```

### Cards

The whole card is clickable. `checkboxPosition` places the checkbox before or after the content.

```tsx
<CheckboxCard
  defaultChecked
  description="Receive a weekly summary."
  icon={<Mail />}
  label="Email"
/>

<CheckboxGroupCard
  defaultValue={['email']}
  items={[
    { description: 'Weekly summary', icon: <Mail />, label: 'Email', value: 'email' },
    { description: 'Urgent alerts only', icon: <Phone />, label: 'SMS', value: 'sms' }
  ]}
/>
```

### Sizes

| Size  | Checkbox | Label |
| ----- | -------- | ----- |
| `xs`  | 12px     | 10px  |
| `sm`  | 14px     | 12px  |
| `md`  | 16px     | 14px  |
| `lg`  | 18px     | 16px  |
| `xl`  | 20px     | 18px  |
| `2xl` | 24px     | 20px  |

In cards, `size` only changes the checkbox; the text and padding stay the same.

### Composition

`size` is not shared through context, so pass it to each part. Link the label through `id` and `htmlFor`.

```tsx
<CheckboxRoot size="lg">
  <CheckboxControl
    defaultChecked
    color="success"
    id="newsletter"
    size="lg"
  >
    <CheckboxIndicator>
      <Check className="size-full" />
    </CheckboxIndicator>
  </CheckboxControl>
  <Label
    htmlFor="newsletter"
    size="lg"
  >
    Subscribe
  </Label>
</CheckboxRoot>
```

## API

### Checkbox

Also accepts the other Radix `Checkbox.Root` props, such as `name`, `value` and `required`. They are passed to the checkbox button, while `ref` points to the root element.

| Prop                  | Type                                                                                                    | Default     | Description                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------- |
| `checked`             | `boolean \| 'indeterminate'`                                                                            | -           | Checked state (controlled)                               |
| `defaultChecked`      | `boolean \| 'indeterminate'`                                                                            | `false`     | Initial checked state (uncontrolled)                     |
| `onCheckedChange`     | `(checked: boolean \| 'indeterminate') => void`                                                         | -           | Called when the checked state changes                    |
| `children`            | `ReactNode`                                                                                             | -           | Label                                                    |
| `color`               | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                              |
| `size`                | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Size of the checkbox, label and spacing                  |
| `shape`               | `'square' \| 'rounded'`                                                                                 | `'square'`  | Shape of the checkbox                                    |
| `disabled`            | `boolean`                                                                                               | `false`     | Disable the checkbox                                     |
| `checkedIcon`         | `ReactNode`                                                                                             | `<Check />` | Icon for the checked state                               |
| `indeterminateIcon`   | `ReactNode`                                                                                             | `<Minus />` | Icon for the indeterminate state                         |
| `forceMountIndicator` | `true`                                                                                                  | -           | Keep the indicator mounted, for custom animations        |
| `className`           | `ClassValue`                                                                                            | -           | Root class; replaces `classNames.root` when both are set |
| `classNames`          | `CheckboxUi`                                                                                            | -           | Class for each slot                                      |
| `rootProps`           | `CheckboxRootProps`                                                                                     | -           | Props passed to `CheckboxRoot`                           |
| `indicatorProps`      | `CheckboxIndicatorProps`                                                                                | -           | Props passed to `CheckboxIndicator`                      |

### CheckboxGroup

| Prop                | Type                                                                                                    | Default        | Description                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------- |
| `items`             | `CheckboxItemProps[]`                                                                                   | -              | Options; `label` and `value` are required                     |
| `value`             | `string[]`                                                                                              | -              | Selected values (controlled)                                  |
| `defaultValue`      | `string[]`                                                                                              | `[]`           | Initial selected values (uncontrolled)                        |
| `onValueChange`     | `(value: string[]) => void`                                                                             | -              | Called when the selected values change                        |
| `orientation`       | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | Layout direction                                              |
| `disabled`          | `boolean`                                                                                               | `false`        | Disable all options                                           |
| `color`             | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | Theme color                                                   |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | Size of the options and the space between them                |
| `checkedIcon`       | `ReactNode`                                                                                             | `<Check />`    | Icon for the checked state                                    |
| `indeterminateIcon` | `ReactNode`                                                                                             | `<Minus />`    | Icon for the indeterminate state                              |
| `className`         | `ClassValue`                                                                                            | -              | Root class; replaces `classNames.groupRoot` when both are set |
| `classNames`        | `CheckboxUi`                                                                                            | -              | Class for each slot                                           |

### CheckboxCard

Also accepts the other Radix `Checkbox.Root` props. `ref` points to the card.

| Prop                  | Type                                                                                                    | Default     | Description                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------- |
| `checked`             | `boolean \| 'indeterminate'`                                                                            | -           | Checked state (controlled)                               |
| `defaultChecked`      | `boolean \| 'indeterminate'`                                                                            | `false`     | Initial checked state (uncontrolled)                     |
| `onCheckedChange`     | `(checked: boolean \| 'indeterminate') => void`                                                         | -           | Called when the checked state changes                    |
| `label`               | `ReactNode`                                                                                             | -           | Card title                                               |
| `description`         | `ReactNode`                                                                                             | -           | Description below the title                              |
| `icon`                | `ReactNode`                                                                                             | -           | Icon before the title; must be a single React element    |
| `checkboxPosition`    | `'left' \| 'right'`                                                                                     | `'left'`    | Position of the checkbox                                 |
| `color`               | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                              |
| `size`                | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Size of the checkbox                                     |
| `shape`               | `'square' \| 'rounded'`                                                                                 | `'square'`  | Shape of the checkbox                                    |
| `disabled`            | `boolean`                                                                                               | `false`     | Disable the checkbox                                     |
| `checkedIcon`         | `ReactNode`                                                                                             | `<Check />` | Icon for the checked state                               |
| `indeterminateIcon`   | `ReactNode`                                                                                             | `<Minus />` | Icon for the indeterminate state                         |
| `forceMountIndicator` | `true`                                                                                                  | -           | Keep the indicator mounted, for custom animations        |
| `className`           | `ClassValue`                                                                                            | -           | Root class; replaces `classNames.card` when both are set |
| `classNames`          | `CheckboxUi`                                                                                            | -           | Class for each slot                                      |

### CheckboxGroupCard

Accepts all `CheckboxGroup` props. Items also accept `icon` and `description`.

| Prop               | Type                    | Default     | Description              |
| ------------------ | ----------------------- | ----------- | ------------------------ |
| `checkboxPosition` | `'left' \| 'right'`     | `'right'`   | Position of the checkbox |
| `shape`            | `'square' \| 'rounded'` | `'rounded'` | Shape of the checkboxes  |

### Subcomponents

| Subcomponent        | Description                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `CheckboxRoot`      | Container; accepts `size`, `className` and native `div` attributes                                                   |
| `CheckboxControl`   | Checkbox button; accepts `color`, `size`, `shape`, `className` and Radix `Checkbox.Root` props                       |
| `CheckboxIndicator` | Icon container, mounted only when checked or indeterminate; accepts `className` and Radix `Checkbox.Indicator` props |

### classNames slots

| Slot              | Element                 |
| ----------------- | ----------------------- |
| `root`            | Container of `Checkbox` |
| `control`         | Checkbox button         |
| `indicator`       | Icon container          |
| `label`           | Label of `Checkbox`     |
| `groupRoot`       | Container of a group    |
| `card`            | Card                    |
| `cardContent`     | Card content            |
| `cardLabel`       | Card title              |
| `cardDescription` | Card description        |

## Notes

- Selected values are ordered by when they were selected, not by their position in `items`.
- A group renders `role="group"` but does not accept `aria-label`. To name it, place it in a `fieldset` with a `legend`.
- With `forceMountIndicator`, the icon stays visible when unchecked. Hide it through `classNames.indicator`, for example `data-[state=unchecked]:opacity-0`.
- The `checkbox` defaults in `ConfigProvider` only apply to `Checkbox`, not to groups or cards.
- To turn a single setting on or off immediately, use [`Switch`](../switch).
