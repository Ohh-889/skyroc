import process from 'node:process';

import boxen, { type Options as BoxenOptions } from 'boxen';
import gradientString from 'gradient-string';
import type { Plugin } from 'vite';

type BoxenBorderStyle = NonNullable<BoxenOptions['borderStyle']>;
type ProjectInfoBorderStyle =
  | Exclude<BoxenBorderStyle, object>
  | Omit<Extract<BoxenBorderStyle, object>, 'horizontal' | 'vertical'>;

/** Boxen settings for the project message. 项目信息框的 Boxen 配置。 */
export type SetupAdminProjectInfoBoxenOptions = Omit<BoxenOptions, 'align' | 'borderStyle'> & {
  /** Border style without deprecated aliases. 边框样式，排除已弃用的自定义边框别名。 */
  borderStyle?: ProjectInfoBorderStyle;
};

/** Controls the content and appearance of the terminal message. 控制终端中项目信息的内容与样式。 */
export interface SetupAdminProjectInfoOptions {
  /** Overrides for the default message box style. 覆盖信息框的默认样式。 */
  boxenOptions?: SetupAdminProjectInfoBoxenOptions;

  /** At least two colors for the text gradient. 文字渐变色，至少指定两种颜色。 */
  colors?: [string, string, ...string[]];

  /** Print the message by default. 是否输出项目信息，默认开启。 */
  enabled?: boolean;

  /** Text to display in the box. 信息框内显示的文字。 */
  message?: string;
}

const DEFAULT_MESSAGE = `您好! 欢迎使用 skyroc-admin 开源项目\n我们为您精心准备了精美的保姆级文档\nhttps://admin-docs.skyroc.me/`;

const DEFAULT_BOXEN_OPTIONS: SetupAdminProjectInfoBoxenOptions = {
  borderColor: '#646cff',
  borderStyle: 'round',
  padding: 0.5
};

/** Print the project message in Vite's `buildStart` hook. 在 Vite 的 `buildStart` 钩子中输出项目信息。 */
export function setupAdminProjectInfo(options: SetupAdminProjectInfoOptions = {}): Plugin {
  const {
    boxenOptions = DEFAULT_BOXEN_OPTIONS,
    colors = ['#646cff', 'magenta'],
    enabled = true,
    message = DEFAULT_MESSAGE
  } = options;
  const resolvedBoxenOptions: SetupAdminProjectInfoBoxenOptions = {
    ...DEFAULT_BOXEN_OPTIONS,
    ...boxenOptions
  };

  return {
    buildStart() {
      if (!enabled) return;

      process.stdout.write(`${createProjectInfoMessage(message, colors, resolvedBoxenOptions)}\n`);
    },
    name: 'skyroc:admin-project-info'
  };
}

function createProjectInfoMessage(
  message: string,
  colors: [string, string, ...string[]],
  boxenOptions: SetupAdminProjectInfoBoxenOptions
) {
  return boxen(gradientString(...colors).multiline(message), boxenOptions);
}
