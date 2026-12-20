import { Illustration, Placeholder, hasIllustration } from '@tinytrails/art';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/theme/tokens';
import { slugCandidates, type Option } from './derive';

/** The picture for one option: an illustration, a big letter or number, or a colour. No emoji. */
export function Picture({ option, size }: { option: Option; size: number }) {
  const s = size * (option.scale ?? 1);
  if (option.color)
    return (
      <View
        style={[
          styles.dot,
          { width: s * 0.8, height: s * 0.8, borderRadius: s, backgroundColor: option.color },
        ]}
      />
    );
  if (option.glyph)
    return (
      <Text
        variant="display"
        color={colors.ink}
        style={{ fontSize: s * 0.7, lineHeight: s * 0.85 }}
        center
      >
        {option.glyph}
      </Text>
    );
  const word = option.word ?? '';
  const slug = slugCandidates(word).find((c) => hasIllustration(c));
  return slug ? (
    <Illustration slug={slug} size={s} label={word} />
  ) : (
    <Placeholder size={s} label={word} />
  );
}

const styles = StyleSheet.create({ dot: { borderWidth: 4, borderColor: colors.ink } });
