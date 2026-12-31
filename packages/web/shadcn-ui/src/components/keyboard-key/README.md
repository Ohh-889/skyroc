# KeyboardKey

English | [简体中文](./README_zh.md)

Displays keyboard keys and shortcuts. Common keys are shown as symbols, such as `⌘` for `command`. Styled with `tailwind-variants`.

It only displays the keys and does not listen for them. For a searchable list of actions with shortcuts, use [`Command`](../command).

## Usage

Pass one key to `value`, or an array for a combination.

```tsx
import { KeyboardKey } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex items-center gap-2">
    <KeyboardKey value="enter" />
    <KeyboardKey value={['meta', 'k']} />
  </div>
);
```

A combination is shown in one box. To show each key in its own box, render several components.

```tsx
<span className="flex items-center gap-1">
  <KeyboardKey value="ctrl" />
  <KeyboardKey value="k" />
</span>
```

### Symbols

`meta`, `alt` and `ctrl` follow the operating system. Use them for shortcuts that work on every system.

| Value       | Shown as                       | Value        | Shown as |
| ----------- | ------------------------------ | ------------ | -------- |
| `meta`      | `⌘` on macOS, `⊞` elsewhere    | `delete`     | `⌦`      |
| `alt`       | `⌥` on macOS, `alt` elsewhere  | `capslock`   | `⇪`      |
| `ctrl`      | `⌃` on macOS, `ctrl` elsewhere | `arrowup`    | `↑`      |
| `command`   | `⌘`                            | `arrowdown`  | `↓`      |
| `option`    | `⌥`                            | `arrowleft`  | `←`      |
| `win`       | `⊞`                            | `arrowright` | `→`      |
| `shift`     | `⇧`                            | `home`       | `↖`      |
| `enter`     | `↵`                            | `end`        | `↘`      |
| `escape`    | `⎋`                            | `pageup`     | `⇞`      |
| `tab`       | `⇥`                            | `pagedown`   | `⇟`      |
| `backspace` | `⌫`                            |              |          |

Any other value is shown in upper case. Set `symbolize={false}` to show values as they are, or pass `children` for custom content.

```tsx
<KeyboardKey
  symbolize={false}
  value="Esc"
/>
```

### Variants

| Variant   | Appearance                           |
| --------- | ------------------------------------ |
| `outline` | Page background and border (default) |
| `solid`   | Dark background                      |
| `ghost`   | Muted background                     |

### Sizes

| Size  | Height | Text |
| ----- | ------ | ---- |
| `xs`  | 16px   | 8px  |
| `sm`  | 18px   | 10px |
| `md`  | 20px   | 12px |
| `lg`  | 24px   | 14px |
| `xl`  | 28px   | 16px |
| `2xl` | 32px   | 20px |

### Formatting text

`useKeyboardKey` applies the same rules to plain text.

```tsx
import { useKeyboardKey } from '@skyroc/web-ui';

const SaveHint = () => {
  const { getKeyboardKey } = useKeyboardKey();

  return <span title={`${getKeyboardKey('ctrl')} + ${getKeyboardKey('s')}`}>Save</span>;
};
```

## API

### KeyboardKey

Also accepts the other native `<kbd>` attributes.

| Prop        | Type                                            | Default     | Description                                          |
| ----------- | ----------------------------------------------- | ----------- | ---------------------------------------------------- |
| `value`     | `KbdValue \| KbdValue[]`                        | -           | One key, or the keys of a combination                |
| `symbolize` | `boolean`                                       | `true`      | Show keys as symbols, and other values in upper case |
| `variant`   | `'solid' \| 'outline' \| 'ghost'`               | `'outline'` | Appearance                                           |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Size                                                 |
| `children`  | `ReactNode`                                     | -           | Custom content, shown instead of `value`             |
| `className` | `ClassValue`                                    | -           | Class of the `<kbd>`                                 |

### useKeyboardKey

Returns `getKeyboardKey(value)`, which formats one key, and `isMacOS`. The symbols are also exported as `builtinKeyboardKeyMap`.

## Accessibility

- Screen readers may skip symbols or read them unclearly. Add an `aria-label`, such as `aria-label="Command K"`, when the shortcut is not described in text.

## Notes

- The operating system is detected after mounting, so on macOS `meta`, `alt` and `ctrl` first show their form for other systems.
- `ConfigProvider` can set `className`, `size` and `variant` through `keyboardKey`, but only for `Kbd`, which `@skyroc/web-ui` exports with the same props. `KeyboardKey` ignores it.
