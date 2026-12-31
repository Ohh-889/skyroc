export interface ScriptMessage {
  /** Stable id used by the scroller. 供滚动容器定位的稳定 id */
  id: string;
  /** Who sent it. 发送者 */
  role: 'assistant' | 'user';
  /** Message text; blank lines separate paragraphs. 消息文本，空行分段 */
  text: string;
}

/** A conversation of user and assistant pairs, sent one turn at a time. 一问一答的对话，每次发送一轮 */
export const SCROLL_SCRIPT: ScriptMessage[] = [
  {
    id: 'q1',
    role: 'user',
    text: '我在给应用做聊天功能，滚动快把我逼疯了。AI 每次流式回复，整个对话都会跳来跳去。'
  },
  {
    id: 'a1',
    role: 'assistant',
    text: '这是流式回复的典型问题。用 MessageScroller 包住消息列表，再开启 autoScroll，新内容到达时视图会停留在底部，用户总能看到最新的文字。\n\n关键在于：只有用户本来就在底部时才会自动滚动。一旦向上翻看之前的内容，自动滚动就会停下来，并保持当前的阅读位置。'
  },
  { id: 'q2', role: 'user', text: '明白了。但发送新消息时还是很突兀，像是整个对话重新加载了一遍。' },
  {
    id: 'a2',
    role: 'assistant',
    text: '这就要用到锚点。在每轮对话的第一条消息上设置 scrollAnchor，它会停在靠近顶部的位置，而不是直接跳到最底部。\n\n上方还会留出一小段上一轮的内容，不会丢失上下文。回复从可视区域内开始显示，没有普通滚动容器那种突然的跳动。'
  },
  { id: 'q3', role: 'user', text: '如果用户正在往上翻看以前的回答呢？我不想把他们强行拉回来。' },
  {
    id: 'a3',
    role: 'assistant',
    text: '不会的。向上滚动就表示用户选择不再跟随，下方不断有新内容到达，当前位置也不会变。\n\n下方有未读内容时，底部会出现 MessageScrollerButton，点一下就能回到最新消息，并恢复自动跟随。'
  },
  { id: 'q4', role: 'user', text: '最后一个问题：读屏软件能正常使用吗？' },
  {
    id: 'a4',
    role: 'assistant',
    text: 'MessageScrollerContent 默认设置了 role="log"，新消息到达时读屏软件会播报。\n\n滚动按钮是真正的 button，带有无障碍名称。已经在底部时，它会从 Tab 顺序中移除，不会留下看不见的焦点。'
  }
];
