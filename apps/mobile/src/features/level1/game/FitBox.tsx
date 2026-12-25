import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

/** Never shrink below this: a 120 dp card with its frame still gives a child a 88 dp target. */
const MIN_SCALE = 0.62;

/**
 * Fills the board and shrinks its child, if it is taller or wider than the board, so the whole
 * game shows on small phones (no part hanging off the board or hidden under the question).
 * The child keeps its natural layout; only a scale is applied, which touches follow too. It is
 * hidden for the one frame before it is measured, so nothing jumps.
 */
export function FitBox({ children, testID }: { children: ReactNode; testID?: string }) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [content, setContent] = useState<{ w: number; h: number } | null>(null);
  const onBox = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
  };
  const onContent = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setContent((c) => (c && c.w === w && c.h === h ? c : { w, h }));
  };
  const measured = box !== null && content !== null && content.h > 0;
  const scale = measured
    ? Math.max(MIN_SCALE, Math.min(1, box.h / content.h, box.w / Math.max(1, content.w)))
    : 1;
  return (
    <View style={styles.box} onLayout={onBox} testID={testID}>
      <View
        onLayout={onContent}
        style={[styles.content, { opacity: measured ? 1 : 0, transform: [{ scale }] }]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center' },
});
