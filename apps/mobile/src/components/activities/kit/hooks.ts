import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import type { ActivityProps } from '../types';

/** Speaks `text` when it first appears or changes. */
export function useSayOnShow(say: (t: string) => void, text: string): void {
  useEffect(() => {
    if (text) say(text);
  }, [say, text]);
}

/** Runs a delayed callback and cancels anything still waiting when the screen closes. */
export function useLater() {
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(
    () => () => {
      ids.current.forEach(clearTimeout);
    },
    [],
  );
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(setTimeout(fn, ms));
  }, []);
}

/** Praise and gentle-retry lines from the spec ("@praise", "@retry"). */
export function useFeedback({ say, line, topic }: Pick<ActivityProps, 'say' | 'line' | 'topic'>) {
  const praise = useCallback(() => say(line(topic.voice.praise)), [say, line, topic]);
  const retry = useCallback(() => say(line(topic.voice.retry)), [say, line, topic]);
  return { praise, retry };
}

/** A small left-right wobble for a wrong tap. Never a red cross, never a penalty. */
export function useShake() {
  const [value] = useState(() => new Animated.Value(0));
  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(value, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(value, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(value, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [value]);
  const style = {
    transform: [{ translateX: value.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) }],
  };
  return { style, shake };
}

/** A gentle bounce for a right answer. */
export function useBounce() {
  const [value] = useState(() => new Animated.Value(1));
  const bounce = useCallback(() => {
    Animated.sequence([
      Animated.timing(value, { toValue: 1.18, duration: 120, useNativeDriver: true }),
      Animated.timing(value, { toValue: 1, duration: 140, useNativeDriver: true }),
    ]).start();
  }, [value]);
  return { style: { transform: [{ scale: value }] }, bounce };
}
