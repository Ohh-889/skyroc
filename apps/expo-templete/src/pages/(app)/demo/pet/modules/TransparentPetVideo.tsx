import { Canvas, Fill, ImageShader, Shader, Skia, useVideo } from '@shopify/react-native-skia';
import { Text } from '@skyroc/native-ui';
import { Asset, useAssets } from 'expo-asset';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { useAnimatedReaction, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { withUniwind } from 'uniwind';

const StyledCanvas = withUniwind(Canvas);
const StyledImage = withUniwind(Image);

function logPlayback(event: string, details: { currentTime: number; duration: number; paused: boolean }) {
  console.log(`[PackedVideo] ${event}`, details);
}

// 视频左半边是 RGB，右半边是同一帧的 Alpha；Skia 输出必须使用预乘 Alpha。
const ALPHA_EFFECT = Skia.RuntimeEffect.Make(`
uniform shader frame;
uniform float2 frameSize;
uniform float2 displaySize;
half4 main(float2 xy) {
  float2 uv = clamp(xy / displaySize, float2(0.0), float2(1.0));
  float halfWidth = frameSize.x * 0.5;
  float2 p = float2(clamp(uv.x * halfWidth, 0.5, halfWidth - 0.5),
                    clamp(uv.y * frameSize.y, 0.5, frameSize.y - 0.5));
  half3 rgb = frame.eval(p).rgb;
  half alpha = clamp(frame.eval(p + float2(halfWidth, 0.0)).r, 0.0, 1.0);
  return half4(rgb * alpha, alpha);
}
`);

interface TransparentPetVideoProps {
  /** 是否允许播放，暂停不销毁解码器 */
  active: boolean;
  /** 原始单幅画面的显示高度，不包含蒙版 */
  height: number;
  /** 视频加载或不可用时显示的透明首帧 */
  poster: number;
  /** 由 prepare-pet-video.sh 生成的本地视频模块 */
  source: number;
  /** 与气泡共用的显示宽度 */
  width: number;
}

interface PackedVideoProps extends TransparentPetVideoProps {
  /** 已经下载到本机的素材，避免解码器依赖 Metro HTTP 地址 */
  uri: string;
}

const PackedVideo = (props: PackedVideoProps) => {
  const { active, height, poster, uri, width } = props;

  const [ready, setReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const paused = useSharedValue(true);

  const { currentFrame, currentTime, duration, size } = useVideo(uri, { paused, looping: true, volume: 0 });

  useAnimatedReaction(
    () => paused.value,
    (isPaused, previous) => {
      if (__DEV__ && isPaused !== previous) {
        scheduleOnRN(logPlayback, '暂停状态变化', { currentTime: currentTime.value, duration, paused: isPaused });
      }
    }
  );

  useAnimatedReaction(
    () => Boolean(currentFrame.value),
    (hasFrame, previous) => {
      if (hasFrame && !previous) scheduleOnRN(setReady, true);
    }
  );
  let message = active ? '正在加载动态画面…' : '已暂停';
  if (timedOut) message = '视频尚未解码成功，当前显示静态预览';

  useEffect(() => {
    paused.value = !active;
  }, [active, paused]);

  useEffect(() => {
    if (ready || !active) return;
    const timeout = setTimeout(() => setTimedOut(true), 10000);
    return () => clearTimeout(timeout);
  }, [active, ready]);

  return (
    <View
      className="relative"
      style={{ width, height }}
    >
      {!ready && (
        <StyledImage
          source={poster}
          contentFit="contain"
          className="absolute inset-0"
        />
      )}
      {ready && size.width > 0 && ALPHA_EFFECT && (
        <StyledCanvas className="absolute inset-0">
          <Fill>
            <Shader
              source={ALPHA_EFFECT}
              uniforms={{ frameSize: [size.width, size.height], displaySize: [width, height] }}
            >
              <ImageShader
                image={currentFrame}
                fit="none"
                tx="clamp"
                ty="clamp"
              />
            </Shader>
          </Fill>
        </StyledCanvas>
      )}
      {!ready && (
        <Text className="absolute inset-x-0 bottom-0 text-center text-xs text-muted-foreground">{message}</Text>
      )}
    </View>
  );
};

export const TransparentPetVideo = (props: TransparentPetVideoProps) => {
  const { height, poster, source, width } = props;

  const [assets, error] = useAssets(source);
  const uri = assets?.[0]?.localUri;
  const unsupported = Platform.OS === 'android' && Number(Platform.Version) < 26;
  let message = '正在加载动态画面…';
  if (!ALPHA_EFFECT) message = '透明画面初始化失败';
  if (unsupported) message = '动态画面需要 Android 8.0 或以上';
  if (error) message = '素材加载失败，请返回后重试';

  useEffect(() => {
    if (!error) return;

    console.error('[TransparentPetVideo] 素材加载失败', error);

    try {
      const asset = Asset.fromModule(source);
      console.error('[TransparentPetVideo] 素材信息', {
        localUri: asset.localUri,
        platform: Platform.OS,
        source,
        type: asset.type,
        uri: asset.uri
      });
    } catch (resolveError) {
      console.error('[TransparentPetVideo] 素材模块解析失败', resolveError);
    }
  }, [error, source]);

  if (uri && !unsupported && ALPHA_EFFECT)
    return (
      <PackedVideo
        key={uri}
        {...props}
        uri={uri}
      />
    );

  return (
    <View
      className="relative"
      style={{ width, height }}
    >
      <StyledImage
        source={poster}
        contentFit="contain"
        className="absolute inset-0"
      />
      <Text className="absolute inset-x-0 bottom-0 text-center text-xs text-muted-foreground">{message}</Text>
      {__DEV__ && Boolean(error) && (
        <Text
          selectable
          className="absolute inset-x-0 top-full mt-2 text-xs text-destructive"
        >
          {error?.message}
        </Text>
      )}
    </View>
  );
};
