/** Exit codes: 1 means problems were found in the project, 2 means the command itself failed. 1 表示检查出问题，2 表示命令本身失败 */
export const EXIT_CODE = { failed: 2, ok: 0, problems: 1 } as const;

/** An error the user can act on; printed without a stack trace. 用户可以自行处理的错误，输出时不带调用栈 */
export class CliError extends Error {
  /** What to do next. 下一步怎么做 */
  readonly hint?: string;

  constructor(message: string, hint?: string) {
    super(message);
    this.name = 'CliError';
    this.hint = hint;
  }
}
