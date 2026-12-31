import { useEffect, useState } from 'react';
import type { ScriptMessage } from './chat-script';

/** Characters added on each tick. 每次增加的字数 */
const CHUNK_SIZE = 3;

/** Plays a script turn by turn and simulates a streamed reply. 逐轮播放预设对话，并模拟流式回复 */
export function useScriptedChat(script: ScriptMessage[], initialCount = 0) {
  const [count, setCount] = useState(initialCount);

  // Length of the reply received so far; null while idle.
  // 当前回复已收到的长度，空闲时为 null
  const [length, setLength] = useState<number | null>(null);

  const isBusy = length !== null;
  const next = isBusy ? undefined : script[count];
  const reply = script[count + 1];

  const messages = script.slice(0, count);

  if (isBusy) {
    messages.push(script[count]);

    if (length > 0) messages.push({ ...reply, text: reply.text.slice(0, length) });
  }

  function send() {
    if (next) setLength(0);
  }

  function reset() {
    setCount(initialCount);
    setLength(null);
  }

  useEffect(() => {
    if (length === null) return undefined;

    const timer = setTimeout(
      () => {
        if (length < reply.text.length) {
          setLength(length + CHUNK_SIZE);
        } else {
          setCount(count + 2);
          setLength(null);
        }
      },
      length === 0 ? 600 : 30
    );

    return () => clearTimeout(timer);
  }, [count, length, reply]);

  return { isBusy, messages, next, reset, send };
}
