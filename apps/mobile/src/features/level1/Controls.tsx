import { Illustration } from '@tinytrails/art';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { useMute } from '@/features/audio/mute';
import { hush } from '@/features/voice/speak';
import { colors, radius, shadows, spacing, touch } from '@/theme/tokens';
import { Squishy } from './game/Squishy';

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
        if (!muted) hush();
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
      <Squishy accessibilityLabel="Say it again" onPress={onRepeat} rounded={EAR / 2} face="#FFF6E5" lip="#E8C79A" faceStyle={styles.ear}>
        <Illustration slug="speaker" size={46} />
      </Squishy>
    </View>
  );
}

/** The "say it again" button: big enough for small fingers, never at the screen edge. */
const EAR = 80;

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
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    ...shadows.card,
  },
  words: { flex: 1, gap: spacing.xs },
  ear: { width: EAR, height: EAR },
});
