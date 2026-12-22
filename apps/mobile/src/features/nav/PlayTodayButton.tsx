import { Illustration } from '@tinytrails/art';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors, fonts } from '@/theme/tokens';

/** Size of the round button (well over the 88 dp a child's tap needs), and how high it stands. */
const SIZE = 96;
const DEPTH = 7;
/** Width and full height of the button with its day tag (for laying out things around it). */
export const PLAY_BUTTON_WIDTH = SIZE;
export const PLAY_BUTTON_HEIGHT = SIZE + DEPTH + 14;

/**
 * The big blue play button on the trail: one tap opens today's day. It stands up like the
 * stepping stones in the bottom menu and sinks a little when pressed.
 */
export function PlayTodayButton({ day, onPress }: { day: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play day ${day}`}
      onPress={onPress}
      hitSlop={8}
      style={styles.root}
    >
      {({ pressed }) => (
        <>
          <View style={styles.base} />
          <View style={[styles.face, pressed && { transform: [{ translateY: DEPTH - 2 }] }]}>
            <Illustration slug="play_blue" size={SIZE} />
            <View style={styles.tag}>
              <Text style={styles.tagText} numberOfLines={1}>
                {`Day ${day}`}
              </Text>
            </View>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { width: PLAY_BUTTON_WIDTH, height: PLAY_BUTTON_HEIGHT },
  // The darker blue "side" of the button, showing below the face.
  base: {
    position: 'absolute',
    top: DEPTH,
    left: SIZE * 0.09,
    width: SIZE * 0.82,
    height: SIZE * 0.82,
    borderRadius: SIZE,
    backgroundColor: '#3A9BC9',
    borderWidth: 3,
    borderColor: colors.ink,
  },
  face: { width: SIZE, alignItems: 'center' },
  tag: {
    marginTop: -14,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  tagText: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.ink },
});
