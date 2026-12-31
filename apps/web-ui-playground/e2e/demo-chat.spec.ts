import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { demoCardContent, expectNoPageErrors, gotoDemo, watchPageErrors } from './helpers';

function viewportOf(page: Page, name: string) {
  return page.getByRole('region', { exact: true, name });
}

/** Distance left to scroll to the end, in pixels. 距离底部还可滚动的像素 */
function distanceToEnd(el: Element) {
  return el.scrollHeight - el.clientHeight - el.scrollTop;
}

test.describe('chat message demos', () => {
  test('头像与气泡底部对齐，分组消息左边缘一致', async ({ page }) => {
    const errors = watchPageErrors(page);
    await gotoDemo(page, 'chat-message');

    const sent = demoCardContent(page, 'Header and Footer').locator(
      '[data-align="end"][data-slot="chat-message-root"]'
    );
    const avatar = await sent.locator('[data-slot="avatar-root"]').boundingBox();
    const bubble = await sent.locator('[data-slot="bubble-content"]').boundingBox();
    expect(Math.abs(avatar!.y + avatar!.height - (bubble!.y + bubble!.height))).toBeLessThan(2);
    expect(avatar!.x).toBeGreaterThan(bubble!.x + bubble!.width);

    const lefts = await page
      .getByRole('group', { name: '林的反馈' })
      .locator('[data-slot="bubble-content"]')
      .evaluateAll(els => els.map(el => el.getBoundingClientRect().left));
    expect(lefts).toHaveLength(3);
    expect(new Set(lefts).size).toBe(1);

    expectNoPageErrors(errors);
  });

  test('反馈按钮可以切换，发送失败的消息可以重试', async ({ page }) => {
    const errors = watchPageErrors(page);
    await gotoDemo(page, 'chat-message');

    const card = demoCardContent(page, 'Actions');
    const like = card.getByRole('button', { exact: true, name: '有帮助' });
    await like.click();
    await expect(like).toHaveAttribute('aria-pressed', 'true');
    await card.getByRole('button', { name: '没有帮助' }).click();
    await expect(like).toHaveAttribute('aria-pressed', 'false');

    await expect(card.getByText('发送失败')).toBeVisible();
    await card.getByRole('button', { name: '重试' }).click();
    await expect(card.getByText('已送达')).toBeVisible();

    expectNoPageErrors(errors);
  });
});

/** Offset of a message from the top of its viewport, in pixels. 消息与可视区域顶部的距离（像素） */
async function offsetInViewport(viewport: Locator, id: string) {
  const item = await viewport.locator(`[data-message-id="${id}"]`).boundingBox();
  const box = await viewport.boundingBox();

  return Math.round(item!.y - box!.y);
}

/** Sends the next scripted turn and waits for the reply to finish. 发送一轮并等待回复完成 */
async function sendTurn(card: Locator) {
  const send = card.getByRole('button', { exact: true, name: '发送' });
  const log = card.getByRole('log');

  await send.click();
  await expect(log).toHaveAttribute('aria-busy', 'true');
  await expect(log).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
}

test.describe('message scroller demos', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDemo(page, 'message-scroller');
  });

  test('新一轮停在顶部附近，按钮可返回最新消息', async ({ page }) => {
    const card = demoCardContent(page, 'Basic');
    const viewport = viewportOf(page, '基础对话');

    await sendTurn(card);
    await sendTurn(card);
    await expect.poll(() => offsetInViewport(viewport, 'q2')).toBeGreaterThan(40);
    expect(await offsetInViewport(viewport, 'q2')).toBeLessThan(90);

    const button = card.locator('[data-slot="message-scroller-button"]');
    await viewport.hover();
    await page.mouse.wheel(0, -1000);
    await expect(button).toHaveAttribute('data-active', 'true');
    await button.click();
    await expect.poll(() => viewport.evaluate(distanceToEnd)).toBeLessThan(9);
    await expect(button).toHaveAttribute('data-active', 'false');
  });

  test('锚点跟随所选角色', async ({ page }) => {
    const card = demoCardContent(page, 'Anchoring Turns');
    const viewport = viewportOf(page, '锚点对话');
    const add = card.getByRole('button', { name: '添加消息' });

    await card.getByRole('tab', { name: '助手消息' }).click();
    // Three clicks per call, two calls: six messages in total.
    // 每次三连击，共添加六条消息
    await add.click({ clickCount: 3 });
    await add.click({ clickCount: 3 });

    await expect(viewport.locator('[data-message-id="a3"]')).toHaveAttribute('data-scroll-anchor', 'true');
    await expect(viewport.locator('[data-message-id="q3"]')).toHaveAttribute('data-scroll-anchor', 'false');
    await expect.poll(() => offsetInViewport(viewport, 'a3')).toBeLessThan(90);
  });

  test('成员加入的提示成为新的锚点', async ({ page }) => {
    const card = demoCardContent(page, 'Group Chat');
    const viewport = viewportOf(page, '群聊');

    await card.getByRole('button', { name: '邀请周宁' }).click();
    await expect.poll(() => offsetInViewport(viewport, 'g4')).toBeLessThan(90);
    await card.getByRole('button', { name: '以周宁的身份发送' }).click();
    await expect(viewport.locator('[data-message-id="g5"]')).toBeInViewport();
  });

  test('调整上一条内容保留的高度', async ({ page }) => {
    const card = demoCardContent(page, 'Keeping Context Visible');
    const viewport = viewportOf(page, '保留上文的对话');

    await card.getByRole('slider').press('End');
    await expect(card.getByText('160px')).toBeVisible();
    await sendTurn(card);
    await expect.poll(() => offsetInViewport(viewport, 'q2')).toBeGreaterThan(150);
    expect(await offsetInViewport(viewport, 'q2')).toBeLessThan(180);
  });

  test('流式回复时跟随最新内容，向上滚动后停止跟随', async ({ page }) => {
    const card = demoCardContent(page, 'Streaming');
    const viewport = viewportOf(page, '流式对话');

    await sendTurn(card);
    await sendTurn(card);
    await sendTurn(card);
    await viewport.hover();
    await page.mouse.wheel(0, 5000);
    await expect.poll(() => viewport.evaluate(distanceToEnd)).toBeLessThan(9);

    await card.getByRole('button', { exact: true, name: '发送' }).click();
    await expect(viewport.locator('[data-message-id="a4"]')).toBeAttached();
    await viewport.hover();
    await page.mouse.wheel(0, -400);
    await expect.poll(() => viewport.evaluate(distanceToEnd)).toBeGreaterThan(50);
    const position = await viewport.evaluate(el => el.scrollTop);
    await expect(card.getByRole('log')).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
    expect(Math.abs((await viewport.evaluate(el => el.scrollTop)) - position)).toBeLessThan(2);
  });

  test('按所选位置打开历史对话', async ({ page }) => {
    const card = demoCardContent(page, 'Opening Position');
    const viewport = viewportOf(page, '已保存的对话');

    await expect.poll(() => offsetInViewport(viewport, 'q4')).toBeGreaterThanOrEqual(0);
    expect(await offsetInViewport(viewport, 'q4')).toBeLessThan(90);

    await card.getByRole('tab', { exact: true, name: 'end' }).click();
    await expect.poll(() => viewport.evaluate(distanceToEnd)).toBeLessThan(9);
    await expect(viewport.locator('[data-message-id="q4"]')).not.toBeInViewport();

    await card.getByRole('tab', { name: 'start' }).click();
    await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBe(0);
  });

  test('加载更早的消息时，正在看的消息位置不变', async ({ page }) => {
    const card = demoCardContent(page, 'Load History');
    const viewport = viewportOf(page, '历史消息');

    await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await viewport.hover();
    await page.mouse.wheel(0, -2000);
    await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBe(0);
    const before = await offsetInViewport(viewport, 'q3');

    await card.getByRole('button', { name: '加载历史消息' }).click();
    await expect(viewport.locator('[data-message-id="q1"]')).toBeAttached();
    await expect.poll(async () => Math.abs((await offsetInViewport(viewport, 'q3')) - before)).toBeLessThan(2);
  });

  test('用户消息按所选动画入场', async ({ page }) => {
    const card = demoCardContent(page, 'Animation');

    await card.getByRole('tab', { name: '弹出' }).click();
    await card.getByRole('button', { exact: true, name: '发送' }).click();
    await expect(card.locator('[data-message-id="q1"]')).toHaveCSS('animation-name', 'enter');
    await expect(card.locator('[data-message-id="a1"]')).toHaveCSS('animation-name', 'none');
  });

  test('在列表之外跳转到指定消息', async ({ page }) => {
    const card = demoCardContent(page, 'Commands');
    const viewport = viewportOf(page, '可跳转的对话');

    await card.getByRole('button', { name: '跳转到…' }).click();
    await page.getByRole('menuitem', { name: /发送新消息时还是很突兀/ }).click();
    await expect.poll(() => offsetInViewport(viewport, 'q2')).toBeLessThan(5);
    expect(await offsetInViewport(viewport, 'q2')).toBeGreaterThan(-5);
  });

  test('目录标记当前位置并可跳转', async ({ page }) => {
    const card = demoCardContent(page, 'Transcript Outline');

    await card.getByRole('button', { name: '对话目录' }).hover();
    const target = page.getByRole('button', { name: /如果用户正在往上翻看/ });
    await target.click();
    await expect(target).toHaveAttribute('aria-current', 'location');
  });

  test('滚动状态随位置更新', async ({ page }) => {
    const card = demoCardContent(page, 'Scroll Status');

    await expect(card.getByText('已到顶部，只能向下滚动')).toBeVisible();
    await viewportOf(page, '显示滚动状态的对话').hover();
    await page.mouse.wheel(0, 150);
    await expect(card.getByText('可以向上或向下滚动')).toBeVisible();
    await page.mouse.wheel(0, 5000);
    await expect(card.getByText('已到底部，只能向上滚动')).toBeVisible();
  });
});
