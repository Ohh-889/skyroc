import { expect, it } from 'vitest';

import { localeResources } from '@shell/i18n/langs';

function messageSchema(value: unknown, path: string): unknown {
  if (typeof value === 'string' && value.trim()) {
    return (value.match(/{{[^{}]+}}/g) ?? []).toSorted();
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, messageSchema(child, `${path}.${key}`)])
    );
  }

  throw new Error(`${path} 必须包含非空文案`);
}

it('中英文共享文案的键路径和插值参数一致', () => {
  expect(messageSchema(localeResources['en-US'], 'en-US')).toEqual(messageSchema(localeResources['zh-CN'], 'zh-CN'));
});
