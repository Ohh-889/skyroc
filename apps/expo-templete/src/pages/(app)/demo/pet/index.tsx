import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavBar, Text } from '@skyroc/native-ui';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { AppState, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';

import { useThemeMode } from '@/feature/theme';
import { FloatingBubble } from './modules/FloatingBubble';
import { TransparentPetVideo } from './modules/TransparentPetVideo';

const Icon = withUniwind(MaterialCommunityIcons);
const PET_VIDEO: number = require('@/assets/demo/running-packed.mp4');
const PET_POSTER: number = require('@/assets/demo/running-poster.png');

const PetDemoScreen = () => {
  const router = useRouter();
  const focused = useIsFocused();
  const { width: windowWidth } = useWindowDimensions();

  const [stageWidth, setStageWidth] = useState(Math.min(windowWidth, 560));
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [playing, setPlaying] = useState(true);
  const [occlusion, setOcclusion] = useState(false);

  const { resolvedTheme, setMode } = useThemeMode();
  const reducedMotion = useReducedMotion();
  const active = focused && foreground && playing && !reducedMotion;
  const dark = resolvedTheme === 'dark';
  let hint = '右上角切换深浅色 · 指标为演示数据';
  if (occlusion) hint = '观察金色气泡从 Buddy 身后经过';
  if (reducedMotion) hint = '已遵循系统的减少动态效果设置';

  function handleStageLayout(event: LayoutChangeEvent) {
    setStageWidth(event.nativeEvent.layout.width);
  }

  function toggleTheme() {
    setMode(dark ? 'light' : 'dark');
  }

  function togglePlayback() {
    setPlaying(previous => !previous);
  }

  function toggleOcclusion() {
    setOcclusion(previous => !previous);
  }

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (__DEV__) {
      console.log('[PetDemo] 播放条件', { active, focused, foreground, playing, reducedMotion });
    }
  }, [active, focused, foreground, playing, reducedMotion]);

  return (
    <View className="flex-1 bg-background">
      <NavBar
        title="Buddy"
        border={false}
        onLeftPress={router.back}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={dark ? '切换浅色' : '切换深色'}
            onPress={toggleTheme}
            className="size-11 items-center justify-center rounded-full bg-muted"
          >
            <Icon
              name={dark ? 'white-balance-sunny' : 'weather-night'}
              size={21}
              colorClassName="accent-foreground"
            />
          </Pressable>
        }
      />
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-[560px] self-center pb-safe-offset-6">
          <View className="flex-row items-center justify-between px-6 pt-4">
            <View>
              <Text className="text-xs font-medium tracking-widest text-muted-foreground">YOUR LITTLE COMPANION</Text>
              <Text className="mt-1 text-xl font-semibold text-foreground">今天也活力满满</Text>
            </View>
            <View className="flex-row items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5">
              <View className="size-1.5 rounded-full bg-success" />
              <Text className="text-xs text-success">运动中</Text>
            </View>
          </View>

          <View
            onLayout={handleStageLayout}
            className="relative mt-5 overflow-hidden"
            style={{ height: stageWidth * 1.23 }}
          >
            <FloatingBubble
              active={active}
              tone="heart"
              x={stageWidth * 0.1}
              y={stageWidth * 0.23}
              size={stageWidth * 0.26}
              duration={3200}
              label="Heart Rate"
              value="104"
              unit="bpm"
              icon="heart-pulse"
            />
            <FloatingBubble
              active={active}
              tone="breath"
              x={stageWidth * 0.34}
              y={stageWidth * 0.045}
              size={stageWidth * 0.245}
              duration={4100}
              drift={-9}
              label="Respiratory"
              value="1.24"
              unit="bpm"
              icon="lungs"
            />
            <FloatingBubble
              active={active}
              tone="sniff"
              x={stageWidth * 0.7}
              y={stageWidth * 0.04}
              size={stageWidth * 0.245}
              duration={3600}
              lift={12}
              label="Sniffing Time"
              value="06:28"
              icon="timer-outline"
            />
            <FloatingBubble
              active={active}
              tone="heart"
              x={stageWidth * 0.11}
              y={stageWidth * 0.055}
              size={stageWidth * 0.065}
              duration={2800}
            />
            <FloatingBubble
              active={active}
              tone="sniff"
              x={stageWidth * 0.87}
              y={stageWidth * 0.36}
              size={stageWidth * 0.065}
              duration={4400}
            />
            <FloatingBubble
              active={active}
              tone="breath"
              x={stageWidth * 0.17}
              y={stageWidth * 0.7}
              size={stageWidth * 0.14}
              duration={3800}
              lift={-stageWidth * 0.12}
            />
            {occlusion && (
              <FloatingBubble
                active={active}
                tone="sniff"
                x={stageWidth * 0.03}
                y={stageWidth * 0.74}
                size={stageWidth * 0.21}
                duration={5000}
                drift={stageWidth * 0.7}
                lift={-stageWidth * 0.05}
              />
            )}
            <View
              pointerEvents="none"
              accessibilityLabel="奔跑中的 Buddy"
              accessibilityRole="image"
              className="absolute left-0"
              style={{ top: stageWidth * 0.45 }}
            >
              <TransparentPetVideo
                source={PET_VIDEO}
                poster={PET_POSTER}
                active={active}
                width={stageWidth}
                height={stageWidth * 0.75}
              />
            </View>
          </View>

          <View className="px-6">
            <Text className="text-3xl font-bold text-foreground">Buddy</Text>
            <Text className="mt-1 text-base text-muted-foreground">3 岁 · 28.4 kg · Border Collie</Text>
            <View className="mt-6 flex-row gap-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={playing ? '暂停动画' : '播放动画'}
                accessibilityState={{ disabled: reducedMotion }}
                disabled={reducedMotion}
                onPress={togglePlayback}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-muted py-3.5"
              >
                <Icon
                  name={playing ? 'pause' : 'play'}
                  size={20}
                  colorClassName="accent-foreground"
                />
                <Text className="font-medium">{playing ? '暂停动画' : '播放动画'}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: occlusion }}
                onPress={toggleOcclusion}
                className={
                  occlusion
                    ? 'flex-1 items-center justify-center rounded-2xl bg-primary py-3.5'
                    : 'flex-1 items-center justify-center rounded-2xl bg-muted py-3.5'
                }
              >
                <Text className={occlusion ? 'font-medium text-primary-foreground' : 'font-medium text-foreground'}>
                  遮挡演示
                </Text>
              </Pressable>
            </View>
            <Text className="mt-3 text-center text-xs leading-5 text-muted-foreground">{hint}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default PetDemoScreen;
