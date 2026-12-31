import { expect, test } from '@playwright/test';
import { demoCardContent, expectNoPageErrors, gotoDemo, watchPageErrors } from './helpers';

test.describe('bubble demos', () => {
  test('消息分组保持顺序，窄屏下长消息换行并靠两侧对齐', async ({ page }) => {
    const errors = watchPageErrors(page);

    await page.setViewportSize({ width: 320, height: 720 });
    await gotoDemo(page, 'bubble');

    const agenda = page.getByRole('group', { name: '评审议程' });
    await expect(agenda.locator('[data-slot="bubble-content"]')).toHaveText([
      '先看移动端。',
      '再过一遍键盘操作。',
      '最后留十分钟讨论。'
    ]);

    const alignment = demoCardContent(page, 'Alignment');
    const incoming = alignment.locator('[data-align="start"]');
    const outgoing = alignment.locator('[data-align="end"]');
    await expect(incoming).toHaveCSS('max-width', '80%');
    await expect(outgoing).toHaveCSS('align-self', 'flex-end');
    const message = incoming.locator('[data-slot="bubble-content"]');
    const layout = await message.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return { lines: range.getClientRects().length, overflows: el.scrollWidth > el.clientWidth };
    });
    expect(layout.lines).toBeGreaterThan(1);
    expect(layout.overflows).toBe(false);
    await expect(demoCardContent(page, 'Rich Content').locator('[data-variant="ghost"]')).toHaveCSS(
      'max-width',
      '100%'
    );

    expectNoPageErrors(errors);
  });

  test('快捷回复支持键盘选择、切换和跳转到议程', async ({ page }) => {
    const errors = watchPageErrors(page);
    await gotoDemo(page, 'bubble');

    const replies = demoCardContent(page, 'Links and Buttons');
    const first = replies.getByRole('button', { name: '周三上午' });
    await first.press('Enter');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(replies.getByRole('status')).toHaveText('好的，那就定在周三上午。');
    await replies.getByRole('button', { name: '周四下午' }).click();
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    await expect(replies.getByRole('status')).toHaveText('好的，那就定在周四下午。');

    await replies.getByRole('link', { name: '查看评审议程' }).click();
    await expect(page.getByRole('group', { name: '评审议程' })).toBeInViewport();
    expectNoPageErrors(errors);
  });

  test('表情显示在气泡上沿，点赞和取消点赞同步更新计数', async ({ page }) => {
    const errors = watchPageErrors(page);
    await gotoDemo(page, 'bubble');

    const reactions = demoCardContent(page, 'Reactions');
    const emoji = reactions.getByRole('img', { name: '庆祝、鼓掌和其他两条回应' });
    await expect(emoji).toHaveAttribute('data-side', 'top');
    await expect(emoji).toHaveAttribute('data-align', 'start');

    const like = reactions.getByRole('button', { name: '点赞' });
    await expect(like).toHaveText('3');
    await like.click();
    await expect(like).toHaveAttribute('aria-pressed', 'true');
    await expect(like).toHaveText('4');
    await like.click();
    await expect(like).toHaveAttribute('aria-pressed', 'false');
    await expect(like).toHaveText('3');
    expectNoPageErrors(errors);
  });

  test('已读提示、错误详情和长消息可以打开和关闭', async ({ page }) => {
    const errors = watchPageErrors(page);
    await gotoDemo(page, 'bubble');

    const trigger = page.getByRole('button', { name: '查看错误详情' });
    const details = page.getByRole('dialog', { name: '发送失败详情' });
    await trigger.click();
    await expect(details).toContainText('单个附件不能超过 10 MB');
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.getByRole('button', { name: '查看已读时间' }).focus();
    await expect(page.getByRole('tooltip')).toHaveText('今天 16:32 已读');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();

    const conclusion = page.getByText('提高深色模式下焦点边框的对比度。');
    await expect(conclusion).toBeHidden();
    await page.getByRole('button', { name: '展开全文' }).click();
    await expect(conclusion).toBeVisible();
    await page.getByRole('button', { name: '收起' }).click();
    await expect(conclusion).toBeHidden();
    expectNoPageErrors(errors);
  });
});
