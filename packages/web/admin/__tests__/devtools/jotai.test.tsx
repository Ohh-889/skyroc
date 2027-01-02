import { act, render } from '@testing-library/react';
import { atom, createStore } from 'jotai';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('在创建 store 前加载入口，关闭面板仍能记录 atom 变化，停用工具后解除订阅', async () => {
  const send = vi.fn();
  const unsubscribe = vi.fn();
  const connect = vi.fn(() => ({ init: vi.fn(), send, subscribe: () => unsubscribe }));
  vi.stubGlobal('__REDUX_DEVTOOLS_EXTENSION__', { connect });

  await import('@shell/devtools/jotai');
  const store = createStore();
  const count = atom(1);
  const unmountAtom = store.sub(count, () => {});
  const { AdminDevtools } = await import('@shell/devtools');
  const { container, rerender } = render(
    <AdminDevtools
      config={{ jotai: { name: 'Orders', panel: false } }}
      store={store}
    />
  );

  expect(container).toBeEmptyDOMElement();
  expect(connect).toHaveBeenCalledWith({ name: 'Orders' });
  act(() => store.set(count, 2));
  expect(send).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ values: { [String(count)]: 2 } }));

  rerender(<AdminDevtools config={{ enabled: false }} />);
  expect(unsubscribe).toHaveBeenCalledOnce();
  send.mockClear();
  act(() => store.set(count, 3));
  expect(send).not.toHaveBeenCalled();
  unmountAtom();
});
