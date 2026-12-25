import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '@/theme/tokens';
import { BLOCK_ART, BLOCK_FACE, BLOCK_TONES, type BlockTone } from './blocks.generated';

/** The letter's colour on each block's cream panel: the block's own colour, deeper, for contrast. */
const INK: Record<BlockTone, string> = {
  coral: '#D9483A',
  sky: '#2C7FAD',
  sun: '#B86E00',
  mint: '#2F8F4E',
  plum: '#7A4FC4',
};

/** Each letter or number keeps its own block colour ("A" and "a" share one). */
export function blockTone(glyph: string): BlockTone {
  let n = 0;
  for (const ch of glyph.toUpperCase()) n += ch.charCodeAt(0);
  return BLOCK_TONES[n % BLOCK_TONES.length]!;
}

/**
 * A letter or number on a chunky 3D toy block. The block is a pre-rendered picture standing on its
 * soft shadow; the letter is drawn on its front panel in the app's own rounded font, so it stays
 * sharp at every size and the download holds five blank blocks instead of one per letter.
 */
export const ToyBlock = memo(function ToyBlock({ glyph, size, tone }: { glyph: string; size: number; tone?: BlockTone }) {
  const t = tone ?? blockTone(glyph);
  const faceH = size * BLOCK_FACE.height;
  const fontSize = Math.round(faceH * (glyph.length > 1 ? 0.62 : 0.8));
  return (
    <View style={{ width: size, height: size }} accessibilityIgnoresInvertColors>
      <Image source={BLOCK_ART[t]} style={StyleSheet.absoluteFill} contentFit="contain" />
      <View
        style={[
          styles.face,
          { left: size * BLOCK_FACE.left, top: size * BLOCK_FACE.top, width: size * BLOCK_FACE.width, height: faceH },
        ]}
      >
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[styles.glyph, { fontSize, lineHeight: Math.round(fontSize * 1.2), color: INK[t] }]}
        >
          {glyph}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  face: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  glyph: { fontFamily: fonts.extrabold, textAlign: 'center', includeFontPadding: false },
});
