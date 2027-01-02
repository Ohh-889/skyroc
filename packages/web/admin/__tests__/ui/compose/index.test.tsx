import type BScroll from '@better-scroll/core';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createInstance } from 'i18next';
import type { DependencyList, ElementType, ReactNode } from 'react';
import { createRef } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  BetterScroll,
  DarkModeContainer,
  FlipText,
  I18nLabel,
  LazyAnimate,
  LookForward,
  NumberTicker,
  Portal,
  SvgIcon,
  TypingAnimation,
  WaveBg
} from '@shell/ui/compose';
import animateFeature from '@shell/ui/compose/animate-feature';

interface MotionElementProps {
  animate?: unknown;
  children?: ReactNode;
  initial?: unknown;
  transition?: unknown;
  variants?: unknown;
  whileInView?: unknown;
}

type DomElementProps = MotionElementProps & Record<string, unknown>;

const MOTION_ONLY_PROPS = ['animate', 'initial', 'transition', 'variants', 'whileInView'] as const;

const EmptyComponent = () => null;

function pickDomProps(props: DomElementProps) {
  const domProps = { ...props };

  MOTION_ONLY_PROPS.forEach(prop => {
    delete domProps[prop];
  });

  return domProps;
}

const betterScrollMocks = vi.hoisted(() => ({
  instances: [] as Record<string, unknown>[],
  BScroll: vi.fn(function MockBScroll(this: Record<string, unknown>, wrapper: Element, options: unknown) {
    this.destroy = vi.fn();
    this.options = options;
    this.refresh = vi.fn();
    this.wrapper = wrapper;
    betterScrollMocks.instances.push(this);
  })
}));

const ahooksMocks = vi.hoisted(() => ({
  contentSize: { height: 100, width: 100 },
  useSizeCallIndex: 0,
  wrapperSize: { height: 100, width: 100 }
}));

const colorMocks = vi.hoisted(() => ({
  getPaletteColorByNumber: vi.fn((color: string, number: number) => `${color}-${number}`)
}));

const intersectionMocks = vi.hoisted(() => ({
  disconnect: vi.fn(),
  observe: vi.fn(),
  trigger: null as null | ((isIntersecting: boolean) => void)
}));

const motionMocks = vi.hoisted(() => ({
  animate: vi.fn(),
  domMax: { name: 'domMax' },
  loadedFeatures: vi.fn(),
  stop: vi.fn(),
  useInView: vi.fn(() => true)
}));

vi.mock('@better-scroll/core', () => ({
  default: betterScrollMocks.BScroll
}));

vi.mock('@iconify/react', async () => {
  const ReactModule = await vi.importActual<typeof import('react')>('react');

  return {
    Icon: (props: { className?: string; icon: string }) =>
      ReactModule.createElement('span', {
        className: props.className,
        'data-icon': props.icon,
        role: 'img'
      })
  };
});

vi.mock('@skyroc/color', () => ({
  getPaletteColorByNumber: colorMocks.getPaletteColorByNumber
}));

vi.mock('ahooks', async () => {
  const ReactModule = await vi.importActual<typeof import('react')>('react');

  return {
    useSize: () => {
      const size = ahooksMocks.useSizeCallIndex % 2 === 0 ? ahooksMocks.wrapperSize : ahooksMocks.contentSize;
      ahooksMocks.useSizeCallIndex += 1;

      return size;
    },
    useUpdateEffect: (effect: () => void | (() => void), deps: DependencyList) => {
      const mounted = ReactModule.useRef(false);

      ReactModule.useEffect(() => {
        if (mounted.current) {
          return effect();
        }

        mounted.current = true;

        return undefined;
      }, deps);
    }
  };
});

vi.mock('motion/react', async () => {
  const ReactModule = await vi.importActual<typeof import('react')>('react');

  type MotionValueListener = (latest: number) => void;

  function createMotionValue(initialValue: number) {
    let currentValue = initialValue;
    const listeners = new Set<MotionValueListener>();

    return {
      get: () => currentValue,
      on: (_event: string, listener: MotionValueListener) => {
        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },
      set: (nextValue: number) => {
        currentValue = nextValue;
        listeners.forEach(listener => listener(nextValue));
      }
    };
  }

  function createMotionElement(Component: ElementType) {
    return ReactModule.forwardRef<HTMLElement, DomElementProps>((props, ref) => {
      return ReactModule.createElement(Component, {
        ...pickDomProps(props),
        ref
      });
    });
  }

  motionMocks.animate.mockImplementation(
    (_from: number, to: number, options?: { onUpdate?: (latest: number) => void }) => {
      options?.onUpdate?.(to);

      return {
        stop: motionMocks.stop
      };
    }
  );

  return {
    AnimatePresence: (props: { children: ReactNode }) =>
      ReactModule.createElement(ReactModule.Fragment, null, props.children),
    LazyMotion: (props: { children: ReactNode; features: () => Promise<unknown> }) => {
      ReactModule.useEffect(() => {
        props.features().then(features => {
          motionMocks.loadedFeatures(features);
        });
      }, [props.features]);

      return ReactModule.createElement('div', { 'data-testid': 'lazy-motion' }, props.children);
    },
    animate: motionMocks.animate,
    domMax: motionMocks.domMax,
    motion: {
      create: (Component: ElementType) => createMotionElement(Component),
      span: createMotionElement('span')
    },
    useInView: motionMocks.useInView,
    useMotionValue: (initialValue: number) => createMotionValue(initialValue),
    useSpring: (motionValue: ReturnType<typeof createMotionValue>) => motionValue
  };
});

beforeEach(() => {
  class MockIntersectionObserver {
    records: IntersectionObserverEntry[] = [];

    constructor(callback: IntersectionObserverCallback) {
      intersectionMocks.trigger = (isIntersecting: boolean) => {
        callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      };
    }

    disconnect = intersectionMocks.disconnect;

    observe = intersectionMocks.observe;

    takeRecords = () => this.records;

    unobserve = vi.fn();
  }

  ahooksMocks.contentSize = { height: 100, width: 100 };
  ahooksMocks.useSizeCallIndex = 0;
  ahooksMocks.wrapperSize = { height: 100, width: 100 };
  betterScrollMocks.instances = [];
  motionMocks.useInView.mockReturnValue(true);
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('@shell/ui/compose exports', () => {
  it('exposes the public component surface', () => {
    expect(BetterScroll).toBeTypeOf('function');
    expect(DarkModeContainer).toBeTypeOf('function');
    expect(FlipText).toBeTypeOf('function');
    expect(I18nLabel).toBeTypeOf('function');
    expect(LazyAnimate).toBeTypeOf('function');
    expect(LookForward).toBeTypeOf('function');
    expect(NumberTicker).toBeTypeOf('function');
    expect(Portal).toBeTypeOf('function');
    expect(SvgIcon).toBeTypeOf('function');
    expect(TypingAnimation).toBeTypeOf('function');
    expect(WaveBg).toBeTypeOf('function');
  });

  it('exposes the domMax animation feature bundle', () => {
    expect(animateFeature).toBe(motionMocks.domMax);
  });
});

describe('BetterScroll', () => {
  it('严格模式下重新挂载只保留一个滚动实例，卸载后每个实例都恰好销毁一次', () => {
    const { unmount } = render(
      <BetterScroll
        options={{ scrollY: true }}
        ref={createRef<BScroll>()}
      />,
      { reactStrictMode: true }
    );
    const [previous, current] = betterScrollMocks.instances;
    expect(previous.destroy).toHaveBeenCalledOnce();
    expect(current.destroy).not.toHaveBeenCalled();

    unmount();
    expect(previous.destroy).toHaveBeenCalledOnce();
    expect(current.destroy).toHaveBeenCalledOnce();
  });

  it('renders the wrapper/content structure and initializes BScroll with options', async () => {
    const options = { bounce: false, scrollY: true };
    const ref = createRef<BScroll>();

    const { container } = render(
      <BetterScroll
        className="custom-scroll"
        options={options}
        ref={ref}
      >
        <span>Scrollable content</span>
      </BetterScroll>
    );

    await waitFor(() => {
      expect(betterScrollMocks.BScroll).toHaveBeenCalledOnce();
    });

    const wrapper = container.firstElementChild as HTMLElement;
    const content = screen.getByText('Scrollable content').parentElement;

    expect(wrapper).toHaveClass('h-full', 'text-left', 'custom-scroll');
    expect(content).toHaveClass('inline-block');
    expect(content).not.toHaveClass('h-full');
    expect(betterScrollMocks.BScroll).toHaveBeenCalledWith(wrapper, options);
  });

  it('refreshes the BScroll instance when measured dimensions change', async () => {
    const ref = createRef<BScroll>();

    const { rerender, unmount } = render(
      <BetterScroll
        options={{ scrollY: false }}
        ref={ref}
      >
        <span>Initial content</span>
      </BetterScroll>
    );

    await waitFor(() => {
      expect(betterScrollMocks.BScroll).toHaveBeenCalledOnce();
    });

    ahooksMocks.wrapperSize = { height: 100, width: 160 };
    ahooksMocks.contentSize = { height: 100, width: 180 };

    rerender(
      <BetterScroll
        options={{ scrollY: false }}
        ref={ref}
      >
        <span>Updated content</span>
      </BetterScroll>
    );

    const instance = betterScrollMocks.instances[0];

    await waitFor(() => {
      expect(instance.refresh).toHaveBeenCalledOnce();
    });

    expect(screen.getByText('Updated content').parentElement).toHaveClass('h-full');
    expect(ref.current).toBe(instance);
    expect(betterScrollMocks.BScroll).toHaveBeenCalledOnce();
    unmount();
    expect(ref.current).toBeNull();
    expect(instance.destroy).toHaveBeenCalledOnce();
  });
});

describe('DarkModeContainer', () => {
  it('renders children with base, inverted, and custom classes', () => {
    render(
      <DarkModeContainer
        className="custom-container"
        data-testid="container"
        inverted
      >
        Content
      </DarkModeContainer>
    );

    expect(screen.getByTestId('container')).toHaveClass(
      'bg-container',
      'text-base-text',
      'bg-inverted',
      'text-#1f1f1f',
      'custom-container'
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('FlipText', () => {
  it('splits the word into animated letter elements', () => {
    const { container } = render(
      <FlipText
        className="letter"
        delayMultiple={0.2}
        duration={1}
        word="UI"
      />
    );

    const letters = Array.from(container.querySelectorAll('span'));

    expect(letters.map(letter => letter.textContent).join('')).toBe('UI');
    expect(letters[0]).toHaveClass('drop-shadow-sm', 'letter');
  });
});

describe('I18nLabel', () => {
  it('没有翻译键时使用回退内容，提供键后读取上下文中的翻译', async () => {
    const i18n = createInstance();
    await i18n.init({ lng: 'zh', resources: { zh: { translation: { save: '保存' } } } });
    render(
      <I18nextProvider i18n={i18n}>
        <I18nLabel fallback={<span>Fallback label</span>} />
        <I18nLabel i18nKey="save" />
      </I18nextProvider>
    );

    expect(screen.getByText('Fallback label')).toBeInTheDocument();
    expect(screen.getByText('保存')).toBeInTheDocument();
  });

  it('指定独立的翻译实例时随语言切换更新文案', async () => {
    const i18n = createInstance();
    await i18n.init({
      lng: 'zh',
      resources: { en: { translation: { save: 'Save' } }, zh: { translation: { save: '保存' } } }
    });

    render(
      <I18nLabel
        i18n={i18n}
        i18nKey="save"
      />
    );
    expect(screen.getByText('保存')).toBeInTheDocument();

    await act(async () => {
      await i18n.changeLanguage('en');
    });
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(screen.queryByText('保存')).not.toBeInTheDocument();
  });
});

describe('LazyAnimate', () => {
  it('wraps children in LazyMotion and loads domMax features', async () => {
    render(
      <LazyAnimate>
        <span>Animated child</span>
      </LazyAnimate>
    );

    expect(screen.getByTestId('lazy-motion')).toBeInTheDocument();
    expect(screen.getByText('Animated child')).toBeInTheDocument();

    await waitFor(() => {
      expect(motionMocks.loadedFeatures).toHaveBeenCalledWith(motionMocks.domMax);
    });
  });
});

describe('LookForward', () => {
  it('renders the default local icon and fallback title', () => {
    const { container } = render(<LookForward title="Preparing" />);

    expect(screen.getByText('Preparing')).toBeInTheDocument();
    expect(container.querySelector('use')).toHaveAttribute('href', '#icon-local-expectation');
  });

  it('renders custom children instead of the fallback title', () => {
    render(
      <LookForward title="Preparing">
        <p>Custom content</p>
      </LookForward>
    );

    expect(screen.getByText('Custom content')).toBeInTheDocument();
    expect(screen.queryByText('Preparing')).not.toBeInTheDocument();
  });
});

describe('NumberTicker', () => {
  it('目标值变化时取消上一段定时动画，卸载时取消当前动画', () => {
    vi.useFakeTimers();
    const { rerender, unmount } = render(
      <NumberTicker
        duration={1}
        value={10}
      />
    );
    expect(motionMocks.stop).not.toHaveBeenCalled();

    rerender(
      <NumberTicker
        duration={1}
        value={25}
      />
    );
    expect(motionMocks.stop).toHaveBeenCalledOnce();
    expect(screen.getByText('25')).toBeInTheDocument();

    unmount();
    expect(motionMocks.stop).toHaveBeenCalledTimes(2);
  });

  it('卸载后到达的最后一帧不会再写入已移除的节点', () => {
    const { unmount } = render(
      <NumberTicker
        duration={1}
        value={42}
      />
    );
    const ticker = screen.getByText('42');
    const { onUpdate } = motionMocks.animate.mock.calls[0][2];

    unmount();
    expect(() => onUpdate(43)).not.toThrow();
    expect(ticker).toHaveTextContent('42');
  });

  it('定时动画进入视口后才开始，并使用传入的延迟', () => {
    motionMocks.useInView.mockReturnValue(false);
    const ticker = (
      <NumberTicker
        delay={0.5}
        duration={1}
        value={10}
      />
    );
    const { rerender } = render(ticker);
    expect(motionMocks.animate).not.toHaveBeenCalled();

    motionMocks.useInView.mockReturnValue(true);
    rerender(<div>{ticker}</div>);
    expect(motionMocks.animate).toHaveBeenCalledWith(0, 10, expect.objectContaining({ delay: 0.5, duration: 1 }));
  });

  it('updates the displayed value after the configured delay', () => {
    vi.useFakeTimers();

    render(
      <NumberTicker
        decimalPlaces={1}
        delay={0.1}
        prefix="$"
        suffix="USD"
        value={1234.56}
      />
    );

    const ticker = screen.getByText('$ 0 USD');

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(ticker).toHaveTextContent('$ 1,234.6 USD');
  });

  it('does not start the delayed spring update before entering view', () => {
    vi.useFakeTimers();
    motionMocks.useInView.mockReturnValue(false);

    render(
      <NumberTicker
        delay={0.1}
        prefix="Hidden"
        value={10}
      />
    );

    const ticker = screen.getByText('Hidden 0');

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(ticker).toHaveTextContent('Hidden 0');
  });

  it('ignores delayed spring updates after unmount', () => {
    vi.useFakeTimers();

    const { unmount } = render(
      <NumberTicker
        delay={0.1}
        value={12}
      />
    );

    unmount();

    expect(() => {
      act(() => {
        vi.advanceTimersByTime(100);
      });
    }).not.toThrow();
  });

  it('uses a duration-based animation when duration is provided', () => {
    const { container } = render(
      <NumberTicker
        duration={0.2}
        prefix="Total"
        value={42}
      />
    );

    expect(motionMocks.animate).toHaveBeenCalledWith(
      0,
      42,
      expect.objectContaining({
        duration: 0.2,
        onUpdate: expect.any(Function)
      })
    );
    expect(container.firstElementChild).toHaveTextContent('Total 42');
  });

  it('animates down from the value to zero when direction is down', () => {
    const { container } = render(
      <NumberTicker
        direction="down"
        duration={0.2}
        suffix="left"
        value={8}
      />
    );

    expect(motionMocks.animate).toHaveBeenCalledWith(
      8,
      0,
      expect.objectContaining({
        duration: 0.2,
        onUpdate: expect.any(Function)
      })
    );
    expect(container.firstElementChild).toHaveTextContent('0 left');
  });
});

describe('Portal', () => {
  it('启用自动创建时复用已有容器，内容更新和卸载均保留原有节点', () => {
    const target = document.createElement('section');
    target.id = 'shared-target';
    target.textContent = '原有内容';
    document.body.appendChild(target);

    const { rerender, unmount } = render(
      <Portal
        autoCreate
        container="#shared-target"
      >
        第一条
      </Portal>
    );
    expect(target).toHaveTextContent('第一条');

    rerender(
      <Portal
        autoCreate
        container="#shared-target"
      >
        第二条
      </Portal>
    );
    expect(target).toHaveTextContent('第二条');
    expect(target).not.toHaveTextContent('第一条');

    unmount();
    expect(target).toBeInTheDocument();
    expect(target.textContent).toBe('原有内容');
  });

  it('renders fallback content before a target element is found', () => {
    render(
      <Portal
        container="#missing-target"
        fallback={<span>Missing target</span>}
      >
        <span>Portal content</span>
      </Portal>
    );

    expect(screen.getByText('Missing target')).toBeInTheDocument();
    expect(screen.queryByText('Portal content')).not.toBeInTheDocument();
  });

  it('renders fallback content when the runtime target value is unsupported', () => {
    render(
      <Portal
        container={null as unknown as HTMLElement}
        fallback={<span>Unsupported target</span>}
      >
        <span>Portal content</span>
      </Portal>
    );

    expect(screen.getByText('Unsupported target')).toBeInTheDocument();
    expect(screen.queryByText('Portal content')).not.toBeInTheDocument();
  });

  it('renders children into an existing id target', async () => {
    const target = document.createElement('section');
    target.id = 'portal-target';
    document.body.appendChild(target);

    render(
      <Portal container="#portal-target">
        <span>Portal content</span>
      </Portal>
    );

    await waitFor(() => {
      expect(target).toHaveTextContent('Portal content');
    });
  });

  it('renders children into an HTMLElement target', async () => {
    const target = document.createElement('section');
    document.body.appendChild(target);

    render(
      <Portal container={target}>
        <span>Element portal</span>
      </Portal>
    );

    await waitFor(() => {
      expect(target).toHaveTextContent('Element portal');
    });
  });

  it('renders children into a CSS selector target', async () => {
    const target = document.createElement('section');
    target.className = 'portal-selector-target';
    document.body.appendChild(target);

    render(
      <Portal container=".portal-selector-target">
        <span>Selector portal</span>
      </Portal>
    );

    await waitFor(() => {
      expect(target).toHaveTextContent('Selector portal');
    });
  });

  it('auto-creates and cleans up the target element', async () => {
    const { unmount } = render(
      <Portal
        autoCreate
        container="#created-target"
        tagName="section"
      >
        <span>Created portal</span>
      </Portal>
    );

    await waitFor(() => {
      expect(document.getElementById('created-target')).toHaveTextContent('Created portal');
    });

    unmount();

    expect(document.getElementById('created-target')).toBeNull();
  });

  it('auto-creates a plain string target without a hash prefix', async () => {
    const { unmount } = render(
      <Portal
        autoCreate
        container="plain-created-target"
      >
        <span>Plain created portal</span>
      </Portal>
    );

    await waitFor(() => {
      expect(document.getElementById('plain-created-target')).toHaveTextContent('Plain created portal');
    });

    unmount();

    expect(document.getElementById('plain-created-target')).toBeNull();
  });
});

describe('SvgIcon', () => {
  it('同时提供两类图标时优先使用本地符号和自定义前缀', () => {
    const { container } = render(
      <SvgIcon
        icon="mdi:home"
        localIcon="home"
        localIconPrefix="app"
      />
    );
    expect(container.querySelector('use')).toHaveAttribute('href', '#app-home');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders local svg icons and normalizes empty local names', () => {
    const { container, rerender } = render(
      <SvgIcon
        className="local-icon"
        localIcon="home"
      />
    );

    expect(container.querySelector('svg')).toHaveClass('local-icon');
    expect(container.querySelector('use')).toHaveAttribute('href', '#icon-local-home');

    rerender(<SvgIcon localIcon="" />);

    expect(container.querySelector('use')).toHaveAttribute('href', '#icon-local-no-icon');
  });

  it('renders Iconify icons when no local icon is provided', () => {
    render(
      <SvgIcon
        className="remote-icon"
        icon="mdi:home"
      />
    );

    expect(screen.getByRole('img')).toHaveAttribute('data-icon', 'mdi:home');
    expect(screen.getByRole('img')).toHaveClass('remote-icon');
  });
});

describe('TypingAnimation', () => {
  it('更换文本时停止旧的打字任务，按新间隔从首字开始', () => {
    vi.useFakeTimers();
    const { container, rerender, unmount } = render(<TypingAnimation duration={10}>旧文本</TypingAnimation>);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(container.textContent).toBe('旧');

    rerender(<TypingAnimation duration={20}>更新</TypingAnimation>);
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(container.textContent).toBe('更');
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(container.textContent).toBe('更新');

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('进入视口前卸载会停止观察', () => {
    const { unmount } = render(<TypingAnimation startOnView>等待</TypingAnimation>);
    expect(intersectionMocks.disconnect).not.toHaveBeenCalled();

    unmount();
    expect(intersectionMocks.disconnect).toHaveBeenCalledOnce();
  });

  it('types the text after delay using the configured interval', async () => {
    vi.useFakeTimers();

    const { container } = render(
      <TypingAnimation
        as="p"
        className="typed-text"
        delay={20}
        duration={10}
      >
        Hey
      </TypingAnimation>
    );

    const element = container.querySelector('p') as HTMLElement;

    expect(element).toHaveClass('tracking-[-0.02em]', 'typed-text');
    expect(element).toHaveTextContent('');

    await act(async () => {
      vi.advanceTimersByTime(20);
    });

    await act(async () => {
      vi.advanceTimersByTime(40);
    });

    expect(container.querySelector('p')).toHaveTextContent('Hey');
  });

  it('starts typing only after the element intersects the viewport', async () => {
    vi.useFakeTimers();

    const { container } = render(
      <TypingAnimation
        duration={10}
        startOnView
      >
        View
      </TypingAnimation>
    );

    const element = container.firstElementChild as HTMLElement;

    expect(intersectionMocks.observe).toHaveBeenCalledWith(element);

    await act(async () => {
      intersectionMocks.trigger?.(false);
      vi.advanceTimersByTime(50);
    });

    expect(element).toHaveTextContent('');

    await act(async () => {
      intersectionMocks.trigger?.(true);
      vi.advanceTimersByTime(0);
    });

    await act(async () => {
      vi.advanceTimersByTime(50);
    });

    expect(container.firstElementChild).toHaveTextContent('View');
    expect(intersectionMocks.disconnect).toHaveBeenCalled();
  });

  it('does not observe when the motion element renders without a DOM node', () => {
    render(
      <TypingAnimation
        as={EmptyComponent}
        startOnView
      >
        Hidden
      </TypingAnimation>
    );

    expect(intersectionMocks.observe).not.toHaveBeenCalled();
  });
});

describe('WaveBg', () => {
  it('builds the wave gradients from the theme color palette', () => {
    const { container } = render(<WaveBg themeColor="#1677ff" />);

    expect(colorMocks.getPaletteColorByNumber).toHaveBeenCalledWith('#1677ff', 200);
    expect(colorMocks.getPaletteColorByNumber).toHaveBeenCalledWith('#1677ff', 500);
    expect(container.querySelector('stop[offset="0"]')).toHaveAttribute('stop-color', '#1677ff-200');
    expect(container.querySelector('stop[offset="1"]')).toHaveAttribute('stop-color', '#1677ff-500');
  });
});
