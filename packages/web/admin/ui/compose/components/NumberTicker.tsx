/* eslint-disable react-hooks/exhaustive-deps */
import { clsx } from 'clsx';
import { animate, useInView, useMotionValue, useSpring } from 'motion/react';
import type { ComponentPropsWithoutRef } from 'react';
import { useEffect, useRef } from 'react';

interface NumberTickerProps extends ComponentPropsWithoutRef<'span'> {
  /** - Number of decimal places. 小数位数 */
  decimalPlaces?: number;
  /** - Delay in seconds. 延时时间 单位：秒 */
  delay?: number;
  /** - Animation direction. 动画方向 */
  direction?: 'down' | 'up';
  /** - Duration in seconds. Omit for a natural spring transition. 动画时长 单位：秒 如果不指定 则使用spring动画 更为自然地过渡 */
  duration?: number;
  /** - Prefix. 前缀 */
  prefix?: string;
  /** - Starting value. 起始值 */
  startValue?: number;
  /** - Suffix. 后缀 */
  suffix?: string;
  /** - Target value. 目标值 */
  value: number;
}

const NumberTicker = ({
  className,
  decimalPlaces = 0,
  delay = 0,
  direction = 'up',
  duration,
  prefix = '',
  startValue = 0,
  suffix = '',
  value,
  ...props
}: NumberTickerProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  const endValue = direction === 'down' ? 0 : value;

  const motionValue = useMotionValue(direction === 'down' ? value : 0);

  const isInView = useInView(ref, { margin: '0px', once: true });

  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100
  });

  function updateTextContent(latest: number) {
    if (!ref.current) return;

    const formattedNumber = Intl.NumberFormat('en-US', {
      maximumFractionDigits: decimalPlaces,
      minimumFractionDigits: decimalPlaces
    }).format(Number(latest.toFixed(decimalPlaces)));
    ref.current.textContent = `${prefix} ${formattedNumber} ${suffix}`;
  }

  useEffect(() => {
    if (!isInView) return undefined;

    if (duration) {
      const animation = animate(motionValue.get(), endValue, {
        delay,
        duration,
        onUpdate: latest => {
          // Keep the current value so the next animation continues from it.
          // 记录当前值，目标变化时从这里继续。
          motionValue.set(latest);
          updateTextContent(latest);
        }
      });

      return () => animation.stop();
    }

    const unsubscribe = springValue.on('change', updateTextContent);
    const timer = setTimeout(() => {
      motionValue.set(endValue);
    }, delay * 1000);

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [motionValue, springValue, isInView, delay, endValue, duration]);

  return (
    <span
      className={clsx('inline-block text-white tracking-wider tabular-nums dark:text-dark', className)}
      ref={ref}
      {...props}
    >
      {prefix} {startValue} {suffix}
    </span>
  );
};

export default NumberTicker;
