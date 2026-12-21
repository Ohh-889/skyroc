import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Text } from '@skyroc/native-ui';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated';
import { withUniwind } from 'uniwind';

const Icon = withUniwind(MaterialCommunityIcons);
const COLORS = {
  heart: {
    shell: 'border-destructive/20 bg-destructive/10 dark:bg-destructive/20',
    text: 'text-destructive',
    icon: 'accent-destructive'
  },
  breath: { shell: 'border-info/25 bg-info/10 dark:bg-info/20', text: 'text-info', icon: 'accent-info' },
  sniff: { shell: 'border-warning/30 bg-warning/15 dark:bg-warning/20', text: 'text-warning', icon: 'accent-warning' }
};

interface FloatingBubbleProps {
  /** 停留当前帧，离开页面或暂停时停止动画 */
  active: boolean;
  /** 水平漂移的距离，可为负值 */
  drift?: number;
  /** 错开不同气泡的运动节奏 */
  duration: number;
  /** 指标图标 */
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  /** 没有标题时作为装饰气泡 */
  label?: string;
  /** 垂直漂移的距离，可为负值 */
  lift?: number;
  /** 根据可用宽度缩放气泡 */
  size: number;
  /** 气泡的语义配色 */
  tone: keyof typeof COLORS;
  /** 指标单位 */
  unit?: string;
  /** 指标展示值 */
  value?: string;
  /** 在展示区域中的水平位置 */
  x: number;
  /** 在展示区域中的垂直位置 */
  y: number;
}

export const FloatingBubble = (props: FloatingBubbleProps) => {
  const { active, drift = 8, duration, icon, label, lift = -14, size, tone, unit, value, x, y } = props;

  const progress = useSharedValue(0);
  const motion = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * drift }, { translateY: progress.value * lift }]
  }));
  const colors = COLORS[tone];

  useEffect(() => {
    if (active) {
      progress.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
    }
    return () => cancelAnimation(progress);
  }, [active, duration, progress]);

  return (
    <Animated.View
      accessible={Boolean(label)}
      accessibilityLabel={label ? `${label}, ${value} ${unit ?? ''}` : undefined}
      pointerEvents="none"
      className={`absolute items-center justify-center rounded-full border ${colors.shell}`}
      style={[{ left: x, top: y, width: size, height: size }, motion]}
    >
      {Boolean(label) && (
        <>
          <View className="flex-row items-center gap-1">
            {icon && (
              <Icon
                name={icon}
                size={size * 0.15}
                colorClassName={colors.icon}
              />
            )}
            <Text
              className="text-foreground"
              style={{ fontSize: size * 0.09, lineHeight: size * 0.14 }}
            >
              {label}
            </Text>
          </View>
          <Text
            className={`font-bold ${colors.text}`}
            style={{ fontSize: size * 0.27, lineHeight: size * 0.35 }}
          >
            {value}
          </Text>
          {Boolean(unit) && (
            <Text
              className={colors.text}
              style={{ fontSize: size * 0.11, lineHeight: size * 0.16 }}
            >
              {unit}
            </Text>
          )}
        </>
      )}
    </Animated.View>
  );
};
