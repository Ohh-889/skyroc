# Button

English | [简体中文](./README_zh.md)

Triggers an action. Built on [`Toggle`](../toggle).

For a pressed state, use [`Toggle`](../toggle). See `x`.

## Usage

```md
## Not a heading
```

## API

### Button

Also accepts native `button` attributes.

| Prop      | Type                             | Default    | Description        |
| --------- | -------------------------------- | ---------- | ------------------ |
| `shape`   | `'auto' \| 'circle' \| 'square'` | `'circle'` | Shape              |
| `loading` | `boolean`                        | `false`    | Loading (required) |
| `label`   | `string`                         | Required   | Label              |

### ButtonIcon

Same as `Button`.

### ButtonItem

| Field   | Type     | Description |
| ------- | -------- | ----------- |
| `value` | `string` | Value       |

### classNames slots

| Slot   | Element |
| ------ | ------- |
| `root` | Button  |

## Notes

- First note,
  wrapped.
- Second note.
