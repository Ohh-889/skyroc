# Radio

English | [简体中文](./README_zh.md)

Lets users select one option from a set. Built on [Radix UI Radio Group](https://www.radix-ui.com/primitives/docs/components/radio-group) and styled with `tailwind-variants`.

- **`RadioGroup`**: renders radios from `items` and manages the selected value. Suitable for most cases.
- **`RadioCardGroup`**: a card version of `RadioGroup`, with an icon and a description.
- **`Radio` / `RadioCard`**: a single radio or card, for custom layouts inside `RadioGroupRoot`.
- **`RadioRoot` / `RadioGroupItem` / `RadioIndicator`**: compose the parts yourself when you need full control over the structure.

To select several options, use [`Checkbox`](../checkbox). For a compact switch between views, use [`Segment`](../segment). For long lists, use [`Select`](../select).

## Usage

```tsx
import { RadioGroup } from '@skyroc/web-ui';

const Demo = () => (
  <RadioGroup
    aria-label="Fruit"
    defaultValue="apple"
    items={[
      { label: 'Apple', value: 'apple' },
      { label: 'Orange', value: 'orange' },
      { label: 'Banana', value: 'banana' }
    ]}
  />
);
```

### Controlled

```tsx
const [value, setValue] = useState('apple');

<RadioGroup
  aria-label="Fruit"
  items={items}
  value={value}
  onValueChange={setValue}
/>;
```

To start with nothing selected, use an empty string.

### Vertical

```tsx
<RadioGroup
  aria-label="Fruit"
  items={items}
  orientation="vertical"
/>
```

### Disabled

Set `disabled` on the group to disable all options, or on an item to disable only that one.

```tsx
<RadioGroup
  aria-label="Fruit"
  items={[
    { label: 'Apple', value: 'apple' },
    { disabled: true, label: 'Orange', value: 'orange' }
  ]}
/>
```

### Color and variant

With `outline`, the selected radio is filled with the theme color.

```tsx
<RadioGroup
  aria-label="Fruit"
  color="success"
  items={items}
  variant="outline"
/>
```

### Cards

The whole card is clickable. `radioPosition` places the radio before or after the content.

```tsx
<RadioCardGroup
  aria-label="Notifications"
  defaultValue="email"
  items={[
    { description: 'Weekly summary', icon: <Mail />, label: 'Email', value: 'email' },
    { description: 'Urgent alerts only', icon: <Phone />, label: 'SMS', value: 'sms' }
  ]}
/>
```

Use `renderItem` to replace the content of the cards. The radio itself is still rendered.

```tsx
<RadioCardGroup
  aria-label="Plan"
  items={items}
  renderItem={(item, { checked }) => <span className={checked ? 'text-primary' : undefined}>{item.label}</span>}
/>
```

### In a form

Inside `FormField`, set `trigger="onValueChange"`. The field label is not linked to the group, so also set `aria-label`.

```tsx
<Form>
  <FormField
    label="Fruit"
    name="fruit"
    trigger="onValueChange"
  >
    <RadioGroup
      aria-label="Fruit"
      items={items}
    />
  </FormField>
</Form>
```

### Sizes

| Size  | Radio | Label |
| ----- | ----- | ----- |
| `xs`  | 12px  | 10px  |
| `sm`  | 14px  | 12px  |
| `md`  | 16px  | 14px  |
| `lg`  | 18px  | 16px  |
| `xl`  | 20px  | 18px  |
| `2xl` | 24px  | 20px  |

In cards, `size` also changes the padding, spacing and description. The title uses the label size above.

### Custom layouts

Place `Radio` and `RadioCard` inside `RadioGroupRoot`, which manages the selected value and has no styles of its own.

```tsx
import { Radio, RadioGroupRoot } from '@skyroc/web-ui';

<RadioGroupRoot
  aria-label="Density"
  className="grid grid-cols-2 gap-4"
  defaultValue="compact"
>
  <Radio
    label="Compact"
    value="compact"
  />
  <Radio
    label="Comfortable"
    value="comfortable"
  />
</RadioGroupRoot>;
```

### Composition

`color`, `size` and `variant` are not shared through context, so pass them to each part. Link the label through `id` and `htmlFor`.

```tsx
<RadioGroupRoot
  aria-label="Density"
  defaultValue="compact"
>
  <RadioRoot size="lg">
    <RadioGroupItem
      color="success"
      id="compact"
      size="lg"
      value="compact"
    >
      <RadioIndicator color="success" />
    </RadioGroupItem>
    <Label
      htmlFor="compact"
      size="lg"
    >
      Compact
    </Label>
  </RadioRoot>
</RadioGroupRoot>
```

## API

### RadioGroup

Also accepts the other Radix `RadioGroup.Root` props, such as `name`, `required` and `loop`.

| Prop            | Type                                                                                                    | Default        | Description                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------- |
| `items`         | `RadioGroupProps['items']`                                                                              | -              | Options; each accepts `Radio` props except `classNames`, `color`, `size` and `variant` |
| `value`         | `string`                                                                                                | -              | Selected value (controlled)                                                            |
| `defaultValue`  | `string`                                                                                                | -              | Initial selected value (uncontrolled)                                                  |
| `onValueChange` | `(value: string) => void`                                                                               | -              | Called when the selected value changes                                                 |
| `orientation`   | `'horizontal' \| 'vertical'`                                                                            | `'horizontal'` | Layout direction                                                                       |
| `disabled`      | `boolean`                                                                                               | `false`        | Disable all options                                                                    |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'`    | Theme color                                                                            |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`         | Size of the options and the space between them                                         |
| `variant`       | `'dot' \| 'outline'`                                                                                    | `'dot'`        | Style of the selected radio                                                            |
| `className`     | `ClassValue`                                                                                            | -              | Group class; replaces `classNames.group` when both are set                             |
| `classNames`    | `RadioClassNames`                                                                                       | -              | Class for each slot                                                                    |

### RadioCardGroup

Accepts all `RadioGroup` props, and the props below. Items also accept `icon` and `description`, but do not accept `rootProps`, `itemProps` or `indicatorProps`.

| Prop            | Type                                                                   | Default   | Description                                                      |
| --------------- | ---------------------------------------------------------------------- | --------- | ---------------------------------------------------------------- |
| `radioPosition` | `'left' \| 'right'`                                                    | `'right'` | Position of the radio                                            |
| `renderItem`    | `(item: RadioCardGroupItem, state: RadioCardRenderState) => ReactNode` | -         | Render custom card content; `state` has `checked` and `disabled` |

### Radio

Also accepts the other Radix `RadioGroup.Item` props, which are passed to the radio button.

| Prop             | Type                                                                                                    | Default     | Description                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------- |
| `value`          | `string`                                                                                                | -           | Value of the option, required                            |
| `label`          | `ReactNode`                                                                                             | -           | Label linked to the radio                                |
| `disabled`       | `boolean`                                                                                               | `false`     | Disable the radio                                        |
| `color`          | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                              |
| `size`           | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Size of the radio, label and spacing                     |
| `variant`        | `'dot' \| 'outline'`                                                                                    | `'dot'`     | Style of the selected radio                              |
| `className`      | `ClassValue`                                                                                            | -           | Root class; replaces `classNames.root` when both are set |
| `classNames`     | `Pick<RadioClassNames, 'control' \| 'indicator' \| 'label' \| 'root'>`                                  | -           | Class for each slot                                      |
| `rootProps`      | `RadioRootProps`                                                                                        | -           | Props passed to `RadioRoot`                              |
| `itemProps`      | `RadioGroupItemProps`                                                                                   | -           | Props passed to `RadioGroupItem`                         |
| `indicatorProps` | `RadioIndicatorProps`                                                                                   | -           | Props passed to `RadioIndicator`                         |

### RadioCard

Also accepts the other Radix `RadioGroup.Item` props. `ref` points to the radio button.

| Prop            | Type                                                                                                    | Default     | Description                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `value`         | `string`                                                                                                | -           | Value of the option, required                                                                      |
| `checked`       | `boolean`                                                                                               | -           | Sets `data-state` on the card; does not select the radio. By default, the border follows the radio |
| `label`         | `ReactNode`                                                                                             | -           | Card title                                                                                         |
| `description`   | `ReactNode`                                                                                             | -           | Description below the title                                                                        |
| `icon`          | `ReactNode`                                                                                             | -           | Icon before the title; must be a single React element                                              |
| `children`      | `ReactNode`                                                                                             | -           | Custom content; replaces the icon, title and description                                           |
| `radioPosition` | `'left' \| 'right'`                                                                                     | `'right'`   | Position of the radio                                                                              |
| `disabled`      | `boolean`                                                                                               | `false`     | Disable the card                                                                                   |
| `color`         | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | Theme color                                                                                        |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | Size of the radio, text, padding and spacing                                                       |
| `variant`       | `'dot' \| 'outline'`                                                                                    | `'dot'`     | Style of the selected radio                                                                        |
| `className`     | `ClassValue`                                                                                            | -           | Card class; replaces `classNames.card` when both are set                                           |
| `classNames`    | `RadioClassNames`                                                                                       | -           | Class for each slot                                                                                |

### Subcomponents

| Subcomponent     | Description                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `RadioGroupRoot` | Radix `RadioGroup.Root`; manages the selected value                                                             |
| `RadioRoot`      | Container; accepts `size`, `className` and native `div` attributes                                              |
| `RadioGroupItem` | Radio button; accepts `color`, `size`, `variant`, `className` and Radix `RadioGroup.Item` props                 |
| `RadioIndicator` | Dot, mounted only when selected; accepts `color`, `variant`, `className` and Radix `RadioGroup.Indicator` props |

### classNames slots

| Slot              | Element                                |
| ----------------- | -------------------------------------- |
| `group`           | Container of a group                   |
| `root`            | Container of `Radio`                   |
| `control`         | Radio button                           |
| `indicator`       | Dot                                    |
| `label`           | Label of `Radio`                       |
| `card`            | Card                                   |
| `cardContent`     | Card content                           |
| `cardTextContent` | Container of the title and description |
| `cardLabel`       | Card title                             |
| `cardDescription` | Card description                       |

## Accessibility

- Give every group a name with `aria-label` or `aria-labelledby`.
- An option without `label` needs an `aria-label`.
- `Tab` moves focus into and out of the group. The arrow keys move between options and select them.
- The whole card is the label of its radio, so do not put links or buttons in it.

## Notes

- A selected option cannot be cleared by clicking it again. Add an option such as "None" if users need to undo the choice.
- A `RadioCard` used on its own has no `data-state` unless `checked` is set. Set it if your own classes use `data-[state=checked]`. `RadioCardGroup` does this for you.
- `ConfigProvider` can set `className`, `classNames`, `color` and `size` for `Radio`, `RadioGroup` and `RadioCardGroup` through `radio`. `className` applies to the root of `Radio` and to the container of groups.
