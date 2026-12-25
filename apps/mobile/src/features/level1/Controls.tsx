import { Illustration } from '@tinytrails/art';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { useMute } from '@/features/audio/mute';
import { pauseTune } from '@/features/stories/music';
import { hush } from '@/features/voice/speak';
import { colors, radius, shadows, spacing } from '@/theme/tokens';
import { Squishy } from './game/Squishy';

/**
 * The sound switch in every activity and story: a speaker, crossed out when the sound is off. It
 * silences the voice, the music and the sound effects everywhere, and is remembered between
 * activities and days. Turning it off stops whatever is being said straight away.
 */
export function MuteButton({ size = EAR }: { size?: number }) {
  const muted = useMute((s) => s.muted);
  const toggle = useMute((s) => s.toggle);
  return (
    <Squishy
      testID="sound-toggle"
      accessibilityRole="switch"
      checked={!muted}
      accessibilityLabel={muted ? 'Sound is off' : 'Sound is on'}
      onPress={() => {
        if (!muted) {
          hush();
          pauseTune();
        }
        toggle();
      }}
      rounded={size / 2}
      face={muted ? '#EEE7DD' : '#FFF6E5'}
      lip={muted ? '#CDBFAD' : '#E8C79A'}
      faceStyle={{ width: size, height: size }}
      slop={Math.max(6, Math.ceil((88 - size) / 2))}
    >
      <Illustration slug={muted ? 'speaker_off' : 'speaker'} size={Math.round(size * 0.58)} />
    </Squishy>
  );
}

/**
 * The question at the top of every activity, with the "how to play" line under it, and the sound
 * switch. Tapping the words (or the buddy on the board) says them again.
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
      <Pressable accessibilityRole="button" accessibilityLabel={`${question} Say it again`} onPress={onRepeat} style={styles.words}>
        <Text variant="heading" accessibilityRole="header">
          {question}
        </Text>
        <Text variant="body" color={colors.textSecondary}>
          {howTo}
        </Text>
      </Pressable>
      <MuteButton />
    </View>
  );
}

/** The sound switch: big enough for small fingers (with its lip and touch slop, over 88 dp), never at the screen edge. */
const EAR = 80;

const styles = StyleSheet.create({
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
});
