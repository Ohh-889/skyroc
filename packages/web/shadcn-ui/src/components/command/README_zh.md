# Command 命令面板

[English](./README.md) | 简体中文

可搜索的命令列表，输入文字即可过滤。适用于命令面板、快捷跳转和页内搜索。基于 [cmdk](https://github.com/pacocoursey/cmdk) 封装，使用 `tailwind-variants` 管理样式。

有三种使用方式：

- **`Command`**：通过 `items` 传入命令，适合大多数场景。
- **`CommandDialog`**：用于放置 `Command` 的弹窗，适合全局命令面板。
- **`CommandRoot` / `CommandInput` / `CommandList` / `CommandItem` 等**：需要完全控制结构时，自行组合各个子组件。

在表单中选择值时，请使用 [`Combobox`](../combobox) 或 [`Select`](../select)。

## 使用

```tsx
import type { CommandOptionData } from '@skyroc/web-ui';
import { Command } from '@skyroc/web-ui';
import { Calendar, Settings, User } from 'lucide-react';

const items: CommandOptionData[] = [
  {
    label: '建议',
    children: [{ keywords: ['日历'], label: '日历', leading: <Calendar />, value: 'calendar' }]
  },
  { type: 'separator' },
  {
    label: '设置',
    children: [
      { keywords: ['个人资料'], label: '个人资料', leading: <User />, shortcut: ['command', 'p'], value: 'profile' },
      { keywords: ['设置'], label: '设置', leading: <Settings />, shortcut: ['command', 's'], value: 'settings' }
    ]
  }
];

const Demo = () => (
  <Command
    className="rounded-lg border shadow-md"
    inputProps={{ placeholder: '输入命令或搜索...' }}
    items={items}
    label="命令菜单"
  />
);
```

### 条目类型

| 类型   | 识别方式                            | 说明           |
| ------ | ----------------------------------- | -------------- |
| 命令项 | 默认，或 `type: 'item'`             | 一条命令       |
| 分组   | 包含 `children`，或 `type: 'group'` | 带标题的分组   |
| 分隔线 | `type: 'separator'`                 | 条目之间的横线 |

### 执行命令

点击命令项，或在其高亮时按 `Enter`，都会触发 `onSelect`，参数为该项的 `value`。

```tsx
<Command
  items={[
    { label: '新建文件', value: 'new-file', onSelect: () => createFile() },
    { disabled: true, label: '删除文件', value: 'delete-file' }
  ]}
/>
```

### 搜索

搜索会匹配命令项的 `value` 和 `keywords`。设置了 `value` 后，`label` 不参与搜索；如果显示的文字与 `value` 不同，请把它加到 `keywords` 中。

```tsx
<Command
  empty="没有匹配的命令"
  items={[{ keywords: ['偏好设置', '选项'], label: '偏好设置', value: 'open-settings' }]}
/>
```

可用 `filter` 替换匹配函数。需要在服务端搜索时，关闭内置过滤并自行更新 `items`：

```tsx
const [search, setSearch] = useState('');

<Command
  inputProps={{ value: search, onValueChange: setSearch }}
  items={results}
  shouldFilter={false}
/>;
```

### 快捷键

`shortcut` 仅用于展示，按键需要自行监听。组合键请以数组传入，键名使用小写。`meta`、`ctrl` 和 `alt` 会根据用户的系统显示，`command` 则始终显示为 `⌘`。

```tsx
<Command items={[{ keywords: ['保存'], label: '保存', shortcut: ['meta', 's'], value: 'save' }]} />
```

### 弹窗命令面板

将 `Command` 放入 `CommandDialog`。`title` 和 `description` 供屏幕阅读器读取，不会显示在界面上；如需显示，可在 `classNames.header` 中添加 `not-sr-only`。选中命令项不会自动关闭弹窗，需要在 `onSelect` 中关闭。

```tsx
const Demo = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(prev => !prev);
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <CommandDialog
      description="搜索要执行的命令"
      open={open}
      title="命令面板"
      onOpenChange={setOpen}
    >
      <Command
        inputProps={{ placeholder: '输入命令或搜索...' }}
        items={[{ keywords: ['个人资料'], label: '个人资料', value: 'profile', onSelect: () => setOpen(false) }]}
      />
    </CommandDialog>
  );
};
```

### 尺寸

`size` 控制搜索框高度、列表最大高度、字号和间距。

| 尺寸  | 搜索框高度 | 列表最大高度 | 字号 |
| ----- | ---------- | ------------ | ---- |
| `xs`  | 24px       | 280px        | 10px |
| `sm`  | 28px       | 300px        | 12px |
| `md`  | 32px       | 320px        | 14px |
| `lg`  | 36px       | 360px        | 16px |
| `xl`  | 40px       | 400px        | 18px |
| `2xl` | 48px       | 460px        | 20px |

### 组合子组件

需要 `items` 无法表达的内容（如加载状态）时，可自行组合子组件。`size` 需要在每个子组件上分别设置。

```tsx
<CommandRoot label="命令菜单">
  <CommandInput placeholder="搜索..." />

  <CommandList>
    {loading ? <CommandLoading>加载中...</CommandLoading> : null}
    <CommandEmpty>没有结果</CommandEmpty>

    <CommandGroup heading="文件">
      <CommandItem
        keywords={['新建文件']}
        shortcut={['meta', 'n']}
        value="new-file"
        onSelect={createFile}
      >
        新建文件
      </CommandItem>
    </CommandGroup>
  </CommandList>
</CommandRoot>
```

## API

### Command

支持 cmdk `Command` 的所有属性，下表仅列出常用部分。

| 属性            | 类型                                            | 默认值          | 说明                                   |
| --------------- | ----------------------------------------------- | --------------- | -------------------------------------- |
| `items`         | `CommandOptionData[]`                           | -               | 命令项、分组和分隔线（必填）           |
| `inputProps`    | `CommandInputProps`                             | -               | 传给搜索框的属性，如 `placeholder`     |
| `empty`         | `ReactNode`                                     | `'No results.'` | 没有匹配项时显示的内容                 |
| `label`         | `string`                                        | -               | 无障碍名称，不会显示在界面上           |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`          | 搜索框、列表和命令项的尺寸             |
| `value`         | `string`                                        | -               | 高亮项的值（受控）                     |
| `defaultValue`  | `string`                                        | -               | 初始高亮项的值                         |
| `onValueChange` | `(value: string) => void`                       | -               | 高亮项变化时触发                       |
| `shouldFilter`  | `boolean`                                       | `true`          | 是否自动过滤和排序                     |
| `filter`        | `(value, search, keywords?) => number`          | -               | 自定义匹配得分，0 为隐藏，1 为最佳匹配 |
| `loop`          | `boolean`                                       | `false`         | 方向键移动到首尾时是否循环             |
| `className`     | `ClassValue`                                    | -               | 根元素 class，会取代 `classNames.root` |
| `classNames`    | `CommandClassNames`                             | -               | 各插槽的 class                         |

### 命令项字段

| 字段        | 类型                      | 说明                                   |
| ----------- | ------------------------- | -------------------------------------- |
| `label`     | `ReactNode`               | 显示的内容                             |
| `value`     | `string`                  | 唯一值，不设置时取命令项的文字         |
| `onSelect`  | `(value: string) => void` | 选中时触发                             |
| `disabled`  | `boolean`                 | 禁止选择该项                           |
| `keywords`  | `string[]`                | 额外的搜索关键词                       |
| `leading`   | `ReactNode`               | 显示在内容之前的图标或元素             |
| `trailing`  | `ReactNode`               | 显示在内容之后的元素                   |
| `shortcut`  | `string \| string[]`      | 显示在末尾的快捷键                     |
| `className` | `ClassValue`              | 命令项 class，会取代 `classNames.item` |

### CommandDialog

其他属性会传给 `DialogContent`。

| 属性           | 类型                                                                                                | 默认值  | 说明                                        |
| -------------- | --------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------- |
| `children`     | `ReactNode`                                                                                         | -       | 弹窗内容，通常是 `Command`                  |
| `open`         | `boolean`                                                                                           | -       | 是否打开（受控）                            |
| `defaultOpen`  | `boolean`                                                                                           | `false` | 初始是否打开（非受控）                      |
| `onOpenChange` | `(open: boolean) => void`                                                                           | -       | 打开或关闭时触发                            |
| `title`        | `ReactNode`                                                                                         | -       | 弹窗标题                                    |
| `description`  | `ReactNode`                                                                                         | -       | 弹窗描述                                    |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                     | `'md'`  | 弹窗宽度与内边距                            |
| `className`    | `ClassValue`                                                                                        | -       | 内容容器 class，会取代 `classNames.content` |
| `classNames`   | `Pick<DialogClassNames, 'close' \| 'content' \| 'description' \| 'header' \| 'overlay' \| 'title'>` | -       | 弹窗各插槽的 class                          |

### 子组件

除 `CommandLoading` 外，都支持 `size` 和 `className`。

| 子组件             | 主要属性                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `CommandRoot`      | `label`、`value`、`onValueChange`、`shouldFilter`、`filter`、`loop`                          |
| `CommandInput`     | `value`、`onValueChange`、`placeholder`、`leading`、`trailing`、`classNames`                 |
| `CommandList`      | `children`                                                                                   |
| `CommandEmpty`     | `children`                                                                                   |
| `CommandGroup`     | `heading`、`classNames`                                                                      |
| `CommandItem`      | `value`、`onSelect`、`disabled`、`keywords`、`leading`、`trailing`、`shortcut`、`classNames` |
| `CommandSeparator` | `alwaysRender`                                                                               |
| `CommandShortcut`  | `value`、`children`                                                                          |
| `CommandLoading`   | `progress`、`label`，直接从 cmdk 导出，不带样式                                              |

### classNames 插槽

| Slot           | 对应元素           |
| -------------- | ------------------ |
| `root`         | 最外层容器         |
| `inputWrapper` | 搜索框外层容器     |
| `inputIcon`    | 默认的搜索图标     |
| `input`        | 搜索框             |
| `list`         | 可滚动的列表       |
| `empty`        | 无匹配时显示的内容 |
| `group`        | 分组容器           |
| `groupLabel`   | 分组标题           |
| `item`         | 命令项             |
| `itemIcon`     | `leading` 中的图标 |
| `shortcut`     | 命令项的快捷键     |
| `separator`    | 分隔线             |

## 无障碍

- 请设置 `label`，为搜索框提供名称。
- 焦点始终在搜索框中。用方向键移动，按 `Home`、`End` 跳到首项或末项，按 `Enter` 选中。
- `Ctrl` 加 `N` / `J` 或 `P` / `K` 也可向下或向上移动，设置 `vimBindings={false}` 可关闭。

## 注意事项

- `Command` 的 `value` 和 `onValueChange` 对应高亮项。需要控制搜索文字时，请使用 `inputProps`。
- 命令项的 `value` 不能重复。
- 搜索时分隔线会隐藏，设置 `alwaysRender` 可保持显示。
- 可通过 `ConfigProvider` 的 `command` 统一设置所有 `Command` 的 `className`、`classNames` 和 `size`。
