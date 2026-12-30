# Select

English | [简体中文](./README_zh.md)

Lets users pick one value from a dropdown list. Built on [Radix UI Select](https://www.radix-ui.com/primitives/docs/components/select) and styled with `tailwind-variants`.

- **`Select`**: renders the trigger and the options from `items`. Suitable for most cases.
- **`SelectTrigger` / `SelectContent` / `SelectItem` and others**: compose the parts yourself when you need full control over the structure.

For a list that needs a search box, use [`Combobox`](../combobox). To show a few options directly on the page, use [`Radio`](../radio).

## Usage

```tsx
import { Select } from '@skyroc/web-ui';

const Demo = () => (
  <Select
    items={[
      { label: 'Apple', value: 'apple' },
      { label: 'Banana', value: 'banana' },
      { label: 'Orange', value: 'orange' }
    ]}
    triggerProps={{ 'aria-label': 'Fruit', placeholder: 'Select a fruit' }}
  />
);
```

The trigger fills its container, so set the width on the parent. When `items` is declared outside the component, annotate it as `SelectOptionData[]` so that `type` is inferred correctly.

### Controlled

```tsx
const [value, setValue] = useState('apple');

<Select
  items={items}
  value={value}
  onValueChange={setValue}
/>;
```

Set the value to an empty string to clear the selection and show the placeholder. An option whose `value` is an empty string does the same when selected.

### Groups and separators

An item with `children` is a group, and `{ type: 'separator' }` is a separator.

```tsx
<Select
  items={[
    {
      label: 'Fruits',
      children: [
        { label: 'Apple', value: 'apple' },
        { label: 'Banana', value: 'banana' }
      ]
    },
    { type: 'separator' },
    {
      label: 'Vegetables',
      children: [{ label: 'Carrot', value: 'carrot' }]
    }
  ]}
/>
```

### Position

By default, the list opens over the trigger with the selected option aligned to it. Set `position` to `popper` to open the list next to the trigger instead. `side`, `align` and `sideOffset` only work with `popper`.

```tsx
<Select
  contentProps={{ position: 'popper', side: 'bottom', sideOffset: 4 }}
  items={items}
/>
```

### Icons

`leading` and `trailing` are placed around the label. Set the icon size yourself. In an option they are only shown in the list, so only the label appears in the trigger once it is selected.

```tsx
<Select
  indicatorIcon={<CircleCheck className="size-4" />}
  items={[
    { label: 'Apple', leading: <Apple className="size-4" />, value: 'apple' },
    { label: 'Banana', leading: <Banana className="size-4" />, value: 'banana' }
  ]}
  triggerProps={{
    leading: <ShoppingBasket className="size-4" />,
    triggerIcon: <ChevronsUpDown className="size-4" />
  }}
/>
```

### Disabled

Set `disabled` on `Select` to disable the whole control, or on an item to disable only that one.

```tsx
<Select
  items={[
    { label: 'Apple', value: 'apple' },
    { disabled: true, label: 'Banana', value: 'banana' }
  ]}
/>
```

### In a form

Inside `FormField`, set `trigger="onValueChange"`. The field label is linked to the trigger automatically.

```tsx
<Form>
  <FormField
    label="Fruit"
    name="fruit"
    trigger="onValueChange"
  >
    <Select items={items} />
  </FormField>
</Form>
```

In a native form, set `name` to include the value in the submission.

### Sizes

| Size  | Trigger height | Text | Maximum list height (`popper`) |
| ----- | -------------- | ---- | ------------------------------ |
| `xs`  | 24px           | 10px | 280px                          |
| `sm`  | 28px           | 12px | 300px                          |
| `md`  | 32px           | 14px | 320px                          |
| `lg`  | 36px           | 16px | 360px                          |
| `xl`  | 40px           | 18px | 400px                          |
| `2xl` | 48px           | 20px | 460px                          |

With `item-aligned`, the list can grow to almost the height of the window.

### Composition

The root and the group come from Radix. `size` is not shared through context, so pass it to each part.

```tsx
import { SelectContent, SelectItem, SelectLabel, SelectTrigger } from '@skyroc/web-ui';
import { Select as SelectPrimitive } from 'radix-ui';

<SelectPrimitive.Root defaultValue="apple">
  <SelectTrigger
    aria-label="Fruit"
    placeholder="Select a fruit"
    size="lg"
  />
  <SelectContent size="lg">
    <SelectPrimitive.Group>
      <SelectLabel size="lg">Fruits</SelectLabel>
      <SelectItem
        size="lg"
        value="apple"
      >
        Apple
      </SelectItem>
    </SelectPrimitive.Group>
  </SelectContent>
</SelectPrimitive.Root>;
```

## API

### Select

Also accepts the other Radix `Select.Root` props, such as `form`, `autoComplete` and `dir`. `ref` points to the list, not the trigger.

| Prop            | Type                                            | Default     | Description                                  |
| --------------- | ----------------------------------------------- | ----------- | -------------------------------------------- |
| `items`         | `SelectOptionData[]`                            | -           | Options, groups and separators, required     |
| `value`         | `string`                                        | -           | Selected value (controlled)                  |
| `defaultValue`  | `string`                                        | -           | Initial selected value (uncontrolled)        |
| `onValueChange` | `(value: string) => void`                       | -           | Called when the selected value changes       |
| `open`          | `boolean`                                       | -           | Whether the list is open (controlled)        |
| `defaultOpen`   | `boolean`                                       | `false`     | Whether the list is open initially           |
| `onOpenChange`  | `(open: boolean) => void`                       | -           | Called when the list opens or closes         |
| `disabled`      | `boolean`                                       | `false`     | Disable the whole control                    |
| `id`            | `string`                                        | -           | Id of the trigger, for linking a `<label>`   |
| `name`          | `string`                                        | -           | Field name in a native form                  |
| `required`      | `boolean`                                       | `false`     | Whether a value is required in a native form |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Size of the trigger and the list             |
| `indicatorIcon` | `ReactNode`                                     | `<Check />` | Icon of the selected option                  |
| `classNames`    | `SelectClassNames`                              | -           | Class for each slot                          |
| `triggerProps`  | `SelectTriggerProps`                            | -           | Props passed to `SelectTrigger`              |
| `contentProps`  | `Omit<SelectContentProps, 'children'>`          | -           | Props passed to `SelectContent`              |

### SelectOptionData

An option also accepts the other `SelectItem` props.

| Type      | Field       | Type                     | Description                                    |
| --------- | ----------- | ------------------------ | ---------------------------------------------- |
| Option    | `value`     | `string`                 | Unique value, required                         |
|           | `label`     | `ReactNode`              | Content of the option                          |
|           | `disabled`  | `boolean`                | Disable the option                             |
|           | `leading`   | `ReactNode`              | Content before the label                       |
|           | `trailing`  | `ReactNode`              | Content after the label                        |
|           | `textValue` | `string`                 | Text used for typeahead; defaults to the label |
| Group     | `children`  | `SelectOptionItemData[]` | Options in the group, required                 |
|           | `label`     | `ReactNode`              | Group heading                                  |
| Separator | `type`      | `'separator'`            | Required                                       |

### SelectTrigger

Also accepts native `button` attributes.

| Prop          | Type                                                                    | Default           | Description                                                    |
| ------------- | ----------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------- |
| `placeholder` | `ReactNode`                                                             | -                 | Content shown when nothing is selected                         |
| `leading`     | `ReactNode`                                                             | -                 | Content before the value                                       |
| `trailing`    | `ReactNode`                                                             | -                 | Content after the value                                        |
| `triggerIcon` | `ReactNode`                                                             | `<ChevronDown />` | Arrow icon                                                     |
| `children`    | `ReactNode`                                                             | -                 | Custom display of the selected value                           |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                         | `'md'`            | Size; overrides `size` of `Select`                             |
| `className`   | `ClassValue`                                                            | -                 | Trigger class; replaces `classNames.trigger` when both are set |
| `classNames`  | `Pick<SelectClassNames, 'selectedValue' \| 'trigger' \| 'triggerIcon'>` | -                 | Class for each slot                                            |

### SelectContent

Also accepts the other Radix `Select.Content` props.

| Prop               | Type                                                                                        | Default           | Description                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------ |
| `position`         | `'item-aligned' \| 'popper'`                                                                | `'item-aligned'`  | Align the selected option to the trigger, or open next to it |
| `side`             | `'top' \| 'right' \| 'bottom' \| 'left'`                                                    | `'bottom'`        | Side of the trigger; `popper` only                           |
| `align`            | `'start' \| 'center' \| 'end'`                                                              | `'start'`         | Alignment with the trigger; `popper` only                    |
| `sideOffset`       | `number`                                                                                    | `0`               | Distance from the trigger; `popper` only                     |
| `scrollUpButton`   | `ReactNode`                                                                                 | `<ChevronUp />`   | Scroll up button; must be a single React element             |
| `scrollDownButton` | `ReactNode`                                                                                 | `<ChevronDown />` | Scroll down button; must be a single React element           |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                             | `'md'`            | Size; overrides `size` of `Select`, but not for the options  |
| `className`        | `ClassValue`                                                                                | -                 | List class; replaces `classNames.content` when both are set  |
| `classNames`       | `Pick<SelectClassNames, 'content' \| 'scrollDownButton' \| 'scrollUpButton' \| 'viewport'>` | -                 | Class for each slot                                          |

### Subcomponents

| Subcomponent      | Description                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `SelectItem`      | Option; accepts `leading`, `trailing`, `indicatorIcon`, `size`, `className`, `classNames` and Radix `Select.Item` props |
| `SelectLabel`     | Group heading; must be inside a Radix `Select.Group`                                                                    |
| `SelectSeparator` | Separator                                                                                                               |
| `SelectOption`    | Renders an option, a group or a separator from one `SelectOptionData`, passed as `item`                                 |

### classNames slots

| Slot               | Element                                    |
| ------------------ | ------------------------------------------ |
| `trigger`          | Button that opens the list                 |
| `selectedValue`    | Text of the selected option in the trigger |
| `triggerIcon`      | Arrow icon in the trigger                  |
| `content`          | List container                             |
| `viewport`         | Scrollable area of the list                |
| `scrollUpButton`   | Scroll up button                           |
| `scrollDownButton` | Scroll down button                         |
| `group`            | Group container                            |
| `groupLabel`       | Group heading                              |
| `item`             | Option                                     |
| `itemText`         | Text of an option                          |
| `itemIndicator`    | Icon of the selected option                |
| `separator`        | Separator                                  |

## Accessibility

- The trigger has `role="combobox"`, so its text is not used as its accessible name. Set `aria-label` in `triggerProps`, or set `id` on `Select` and link a `<label>` to it.
- Press `Enter`, `Space` or an arrow key on the trigger to open the list, the arrow keys to move between options, `Enter` or `Space` to choose one and `Esc` to close. Typing characters jumps to a matching option.

## Notes

- Only a single value can be selected, and option values must be unique across all groups.
- `className` on a group applies to its heading and replaces `classNames.groupLabel`.
- The list is rendered in a portal under `body`, so parents with `overflow: hidden` do not clip it.
- `ConfigProvider` can set `classNames` and `size` for all selects through `select`.
