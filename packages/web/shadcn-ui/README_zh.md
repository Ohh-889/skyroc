# @skyroc/web-ui

[English](./README.md) | 简体中文

`@skyroc/web-ui` 是基于 [Radix UI](https://www.radix-ui.com/) 和 [Tailwind CSS](https://tailwindcss.com/) 构建的 React 组件库，支持无障碍访问。可以直接安装 npm 包，也可以通过 [shadcn CLI](https://ui.shadcn.com/docs/cli) 将组件源码添加到项目中。

适用于 Next.js、Vite 以及其他使用 React 19 的项目。

[组件文档](https://web-ui-docs.skyroc.me/) · [在线演示](https://ui-play.skyroc.me) · [更新日志](./CHANGELOG_ZH.md)

## 特性

- **60 多个组件**，涵盖表单、浮层、导航、数据展示、布局和聊天等场景。
- **支持自由组合**，可以直接使用 `Dialog` 等完整组件，也可以按需组合子组件。
- **主题可定制**，支持语义色、预设配色、暗色模式和运行时主题切换。
- **尺寸统一**，通过 `size` 设置从 `xs` 到 `2xl` 的尺寸。
- **全局配置**，通过 `ConfigProvider` 为各组件设置默认属性。
- **TypeScript 支持**，使用 TypeScript 编写，随包提供类型声明。

## 环境要求

- React 19 和 React DOM 19
- Tailwind CSS 4

## 安装

```bash
pnpm add @skyroc/web-ui @skyroc/tailwind-plugin
```

项目需要先配置好 Tailwind CSS。如果尚未配置，请参阅 [Tailwind CSS 安装指南](https://tailwindcss.com/docs/installation)。

## 配置

在项目的 CSS 入口文件中加入以下内容。

```css
@import 'tailwindcss';
@import '@skyroc/web-ui/tailwind.css';

@plugin '@skyroc/tailwind-plugin';
```

## 使用

```tsx
import { Button, Dialog, Input } from '@skyroc/web-ui';

const EditProfile = () => {
  return (
    <Dialog
      description="修改你的姓名。"
      okText="保存"
      title="编辑资料"
      trigger={<Button color="primary">编辑资料</Button>}
      onOk={() => console.log('已保存')}
    >
      <Input placeholder="姓名" />
    </Dialog>
  );
};
```

使用 Next.js App Router 时，如果像上例一样传入事件处理函数，需要在文件顶部添加 `'use client'`。

### 组合子组件

需要自定义组件结构时，可以从 `@skyroc/web-ui/primitives` 导入子组件并自行组合。

```tsx
import { DialogContent, DialogRoot, DialogTrigger } from '@skyroc/web-ui/primitives';
```

## 添加组件源码

如果希望直接修改组件源码，可以跳过 npm 包安装，通过 shadcn CLI 将源码添加到项目中。

```bash
pnpm dlx shadcn@latest add https://ui-play.skyroc.me/r/button.json
```

将 `button` 替换为所需的组件名即可。

## 主题

在 CSS 中配置预设配色和圆角大小。

```css
@plugin '@skyroc/tailwind-plugin' {
  color: blue;
  radius: 0.75;
}
```

给祖先元素（通常是 `<html>`）添加 `dark` 类即可启用暗色模式。

通过 `ConfigProvider` 可以在运行时切换主题，并设置组件的默认属性。

```tsx
import { ConfigProvider } from '@skyroc/web-ui';

<ConfigProvider
  button={{ variant: 'outline' }}
  size="lg"
  theme={{ color: 'blue', radius: 0.75 }}
>
  <App />
</ConfigProvider>;
```

完整配置选项及从右到左（RTL）布局的用法见[主题指南](https://web-ui-docs.skyroc.me/overview/theming)。

## 参与贡献

欢迎在 [Skyroc 仓库](https://github.com/Ohh-889/skyroc) 提交 Issue 和 Pull Request。提交前请先阅读[贡献指南](https://github.com/Ohh-889/skyroc/blob/master/CONTRIBUTING_ZH.md)。

## 许可证

[MIT](https://github.com/Ohh-889/skyroc/blob/master/LICENSE)
