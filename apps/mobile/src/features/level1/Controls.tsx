import { Illustration } from '@tinytrails/art';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { useMute } from '@/features/audio/mute';
import { stopRecordedLine } from '@/features/audio/voice';
import { colors, radius, spacing, touch } from '@/theme/tokens';

/** Turns every sound in the app off and on. Remembered between visits. */
export function MuteButton({ size = touch.child }: { size?: number }) {
  const muted = useMute((s) => s.muted);
  const toggle = useMute((s) => s.toggle);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: !muted }}
      accessibilityLabel={muted ? 'Sound is off' : 'Sound is on'}
      onPress={() => {
        if (!muted) stopRecordedLine();
        toggle();
      }}
      hitSlop={8}
      style={[styles.round, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Illustration slug={muted ? 'speaker_off' : 'speaker'} size={size * 0.62} />
    </Pressable>
  );
}

/**
 * The question at the top of every activity, with the "how to play" line under it and an ear
 * button that reads both again.
 */
export function QuestionBar({
  question,
  howTo,
  onRepeat,
}: {
  question: string;
  howTo: string;
  onRepeat: () => void;
}) {
  return (
    <View style={styles.bar}>
      <View style={styles.words}>
        <Text variant="heading" accessibilityRole="header">
          {question}
        </Text>
        <Text variant="body" color={colors.textSecondary}>
          {howTo}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Say it again"
        onPress={onRepeat}
        hitSlop={8}
        style={[styles.round, styles.ear]}
      >
        <Illustration slug="speaker" size={44} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.border,
    padding: spacing.md,
  },
  words: { flex: 1, gap: spacing.xs },
  ear: { width: touch.child, height: touch.child, borderRadius: touch.child / 2 },
});
