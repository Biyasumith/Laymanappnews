import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  onSuccess: () => void;
  label?: string;
}

const TRACK_HEIGHT = 64;
const THUMB_SIZE = 52;
const TRACK_PADDING = 6;

export default function SwipeButton({ onSuccess, label = 'Swipe to get started' }: Props) {
  const translateX = useSharedValue(0);
  const trackWidth = useSharedValue(0);
  const completed = useSharedValue(false);

  function triggerSuccess() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSuccess();
  }

  const maxX = () => trackWidth.value - THUMB_SIZE - TRACK_PADDING * 2;

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (completed.value) return;
      const max = maxX();
      translateX.value = Math.max(0, Math.min(e.translationX, max));
    })
    .onEnd(() => {
      if (completed.value) return;
      const max = maxX();
      if (translateX.value >= max * 0.85) {
        translateX.value = withSpring(max, { damping: 20 });
        completed.value = true;
        runOnJS(triggerSuccess)();
      } else {
        translateX.value = withSpring(0, { damping: 20 });
      }
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: translateX.value + THUMB_SIZE + TRACK_PADDING * 2,
  }));

  const labelStyle = useAnimatedStyle(() => {
    const max = maxX();
    const opacity = interpolate(translateX.value, [0, max * 0.4], [1, 0], Extrapolation.CLAMP);
    return { opacity };
  });

  const arrowStyle = useAnimatedStyle(() => {
    const max = maxX();
    const opacity = interpolate(translateX.value, [0, max * 0.4], [1, 0], Extrapolation.CLAMP);
    return { opacity };
  });

  return (
    <View
      style={styles.track}
      onLayout={(e) => {
        trackWidth.value = e.nativeEvent.layout.width;
      }}
    >
      {/* Fill bar */}
      <Animated.View style={[styles.fill, fillStyle]} />

      {/* Label */}
      <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>

      {/* Arrow hints */}
      <Animated.View style={[styles.arrows, arrowStyle]}>
        <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.4)" />
        <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.6)" />
        <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.9)" />
      </Animated.View>

      {/* Draggable thumb */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.thumb, thumbStyle]}>
          <Ionicons name="arrow-forward" size={22} color="#FF4500" />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: TRACK_HEIGHT / 2,
    padding: TRACK_PADDING,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: TRACK_HEIGHT / 2,
  },
  label: {
    position: 'absolute',
    alignSelf: 'center',
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
    left: 0,
    right: 0,
    textAlign: 'center',
    paddingLeft: THUMB_SIZE,
  },
  arrows: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
