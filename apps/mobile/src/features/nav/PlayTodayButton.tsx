import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { Play3D } from '@/features/ui3d/Play3D';
import { colors, fonts } from '@/theme/tokens';

/** Width of the button; with the tag under it, the touch area is well over 88 dp. */
const WIDTH = 86;

/**
 * The play button on the trail: one tap opens today's day. A glossy 3D button standing up and
 * facing the child, hovering over its shadow, with the day's number on a tag underneath.
 */
export function PlayTodayButton({ day, onPress }: { day: number; onPress: () => void }) {
  return (
    <Play3D width={WIDTH} onPress={onPress} accessibilityLabel={`Play day ${day}`} testID="play-today">
      <View style={styles.tag}>
        <Text style={styles.tagText} numberOfLines={1}>
          {`Day ${day}`}
        </Text>
      </View>
    </Play3D>
  );
}

const styles = StyleSheet.create({
  tag: {
    marginTop: -6,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  tagText: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.ink },
});
