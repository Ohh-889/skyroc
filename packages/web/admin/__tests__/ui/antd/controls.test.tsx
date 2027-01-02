import type { IconProps } from '@iconify/react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { describe, expect, it, vi } from 'vitest';

import { AppTree, BeyondHiding, ButtonIcon, FullScreen, PinToggler, ReloadButton } from '@shell/ui/antd';

// Stub Iconify requests but keep icon names and styles to verify state changes.
// 隔离 Iconify 的网络加载，保留图标名称和样式以验证状态切换。
vi.mock('@iconify/react', () => ({
  Icon: (props: IconProps) => {
    const { className, icon, style } = props;

    return (
      <svg
        aria-label={String(icon)}
        className={className}
        role="img"
        style={style}
      />
    );
  }
}));

describe('ButtonIcon', () => {
  it('补全缺失的尺寸，透传按钮和图标样式及点击事件', () => {
    const onClick = vi.fn();
    render(
      <ButtonIcon
        className="toolbar"
        classNames={{ button: 'action', icon: 'glyph' }}
        hoverAnimation="rotate"
        icon="mdi:refresh"
        styles={{ icon: { width: 20 } }}
        onClick={onClick}
      />
    );

    const button = screen.getByRole('button');
    const icon = within(button).getByRole('img', { name: 'mdi:refresh' });
    expect(button).toHaveClass('toolbar', 'action', 'h-2xl', 'text-lg');
    expect(icon).toHaveClass('glyph');
    expect(icon).toHaveStyle({ width: '20px' });
    expect(icon.parentElement).toHaveClass('btn-icon-hover-rotate');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('保留自定义尺寸和子内容，禁用时不响应点击', () => {
    const onClick = vi.fn();
    render(
      <ButtonIcon
        disabled
        className="h-8 text-sm"
        icon="mdi:refresh"
        onClick={onClick}
      >
        刷新列表
      </ButtonIcon>
    );

    const button = screen.getByRole('button', { name: '刷新列表' });
    expect(button).toHaveClass('h-8', 'text-sm');
    expect(button).not.toHaveClass('h-2xl');
    expect(button).not.toHaveClass('text-lg');
    expect(within(button).queryByRole('img')).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('工具栏按钮', () => {
  it('FullScreen 点击触发切换，并随全屏状态更新图标和提示', async () => {
    const toggleFullscreen = vi.fn();
    const { container, rerender } = render(
      <FullScreen
        className="text-sm"
        toggleFullscreen={toggleFullscreen}
      />
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('text-sm', 'h-2xl');
    expect(button).not.toHaveClass('text-lg');
    expect(within(button).getByRole('img', { name: 'gridicons:fullscreen' })).toBeInTheDocument();
    fireEvent.mouseOver(button);
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('Fullscreen');
    expect(container).not.toContainElement(tooltip);
    fireEvent.click(button);
    expect(toggleFullscreen).toHaveBeenCalledOnce();

    rerender(
      <FullScreen
        full
        exitTooltip="退出全屏"
        toggleFullscreen={toggleFullscreen}
      />
    );
    expect(within(button).getByRole('img', { name: 'gridicons:fullscreen-exit' })).toBeInTheDocument();
    expect(tooltip).toHaveTextContent('退出全屏');
  });

  it('PinToggler 在按钮父节点显示提示，固定后提供取消固定操作', async () => {
    const onClick = vi.fn();
    const { container, rerender } = render(
      <PinToggler
        className="h-6"
        unpinnedTooltip="固定标签"
        onClick={onClick}
      />
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-6', 'text-lg');
    expect(button).not.toHaveClass('h-2xl');
    expect(within(button).getByRole('img', { name: 'mdi-pin' })).toBeInTheDocument();
    fireEvent.mouseOver(button);
    const tooltip = await within(container).findByRole('tooltip');
    expect(tooltip).toHaveTextContent('固定标签');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    rerender(
      <PinToggler
        pin
        className="h-6"
        onClick={onClick}
      />
    );
    expect(within(button).getByRole('img', { name: 'mdi-pin-off' })).toBeInTheDocument();
    expect(tooltip).toHaveTextContent('Unpin');
  });

  it('ReloadButton 刷新完成后停止旋转', () => {
    const { rerender } = render(<ReloadButton reloading />);
    expect(screen.getByRole('img', { name: 'ant-design:reload-outlined' })).toHaveClass('animate-spin');

    rerender(<ReloadButton reloading={false} />);
    expect(screen.getByRole('img', { name: 'ant-design:reload-outlined' })).not.toHaveClass('animate-spin');
  });
});

describe('BeyondHiding', () => {
  it('直接挂载在 ShadowRoot 下时，缺少父元素也能安全悬停', () => {
    const root = document.createElement('div').attachShadow({ mode: 'open' });
    const { getByText } = render(<BeyondHiding title="标题" />, { container: root });

    fireEvent.mouseOver(getByText('标题'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('内容与父元素等宽时不提示，溢出后才显示并在移出时关闭', async () => {
    const { container } = render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <BeyondHiding
          destroyOnHidden
          title="完整标题"
        />
      </ConfigProvider>
    );
    const title = screen.getByText('完整标题');
    let titleWidth = 100;
    Object.defineProperty(container, 'offsetWidth', { value: 100 });
    Object.defineProperty(title, 'offsetWidth', { get: () => titleWidth });
    fireEvent.mouseOver(title);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    titleWidth = 101;
    fireEvent.mouseOver(title);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('完整标题');
    fireEvent.mouseLeave(title);
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });
});

describe('AppTree', () => {
  const treeData = [{ children: [{ key: 'child', title: '用户' }], key: 'parent', title: '管理' }];

  it('保留默认样式并支持节点展开和选择', async () => {
    const onSelect = vi.fn();
    render(
      <AppTree
        classNames={{ item: 'row', itemSwitcher: 'toggle', itemTitle: 'title' }}
        treeData={treeData}
        onSelect={onSelect}
      />
    );

    const title = screen.getByText('管理');
    expect(title).toHaveClass('title');
    expect(title.closest('.row')).toHaveClass('rounded-md');
    const arrow = screen.getByRole('img', { name: 'ph:caret-down' });
    expect(arrow.closest('.toggle')).toHaveClass('block');
    expect(arrow).toHaveStyle({ transform: 'rotate(-90deg)' });
    expect(screen.queryByText('用户')).not.toBeInTheDocument();

    fireEvent.click(arrow);
    fireEvent.click(await screen.findByText('用户'));
    expect(arrow).toHaveStyle({ transform: 'rotate(0deg)' });
    expect(onSelect).toHaveBeenCalledWith(['child'], expect.objectContaining({ selected: true }));
  });

  it('支持传入自定义展开图标', () => {
    render(
      <AppTree
        switcherIcon={<span>展开</span>}
        treeData={treeData}
      />
    );

    expect(screen.queryByRole('img', { name: 'ph:caret-down' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('展开'));
    expect(screen.getByText('用户')).toBeInTheDocument();
  });
});
