import { Illustration, Placeholder, hasIllustration } from '@tinytrails/art';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import { Text } from '@/components/ui';
import { colors } from '@/theme/tokens';
import { COLOR_HEX, colourOf, slugCandidates, type Option } from './derive';

const INK = '#2B2D42';
const SHAPE_FILL = '#FFC93C';

/** Simple shapes drawn in code (the shape cards need exact geometry). */
function ShapeArt({ shape, size, fill }: { shape: string; size: number; fill: string }) {
  const s = { stroke: INK, strokeWidth: 6, fill };
  const body = (() => {
    switch (shape) {
      case 'circle':
        return <Circle cx={50} cy={50} r={40} {...s} />;
      case 'square':
        return <Rect x={12} y={12} width={76} height={76} rx={6} {...s} />;
      case 'rectangle':
        return <Rect x={6} y={26} width={88} height={48} rx={6} {...s} />;
      case 'triangle':
        return <Polygon points="50,10 92,88 8,88" strokeLinejoin="round" {...s} />;
      case 'oval':
        return <Ellipse cx={50} cy={50} rx={44} ry={30} {...s} />;
      case 'diamond':
        return <Polygon points="50,6 92,50 50,94 8,50" strokeLinejoin="round" {...s} />;
      case 'star':
        return (
          <Polygon
            points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"
            strokeLinejoin="round"
            {...s}
          />
        );
      case 'heart':
        return (
          <Path
            d="M50 88 C20 66 6 50 6 32 C6 18 18 8 31 8 C40 8 47 13 50 20 C53 13 60 8 69 8 C82 8 94 18 94 32 C94 50 80 66 50 88 Z"
            strokeLinejoin="round"
            {...s}
          />
        );
      default:
        return null;
    }
  })();
  if (!body) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {body}
    </Svg>
  );
}
const SHAPES = new Set(['circle', 'square', 'rectangle', 'triangle', 'oval', 'diamond', 'star', 'heart']);

/**
 * The picture for one option: an illustration, a big letter or number, a colour disc or a shape.
 * Handles shadows (silhouette), pale "empty" pictures, stretched tall/short ones and coloured
 * things ("red ball" is a ball on a red disc). Missing art shows a labelled placeholder, never
 * an emoji.
 */
export const Picture = memo(function Picture({ option, size }: { option: Option; size: number }) {
  const s = Math.round(size * (option.scale ?? 1));
  let body: React.ReactNode;
  // A plain colour: a paint pot, a balloon, or just the word "yellow".
  const plain = option.color ?? (option.word ? COLOR_HEX[option.word.trim().toLowerCase()] : undefined);
  if (plain && !option.word?.trim().includes(' ')) {
    body = (
      <View
        style={[styles.dot, { width: s * 0.8, height: s * 0.8, borderRadius: s, backgroundColor: plain }]}
      />
    );
  } else if (option.glyph) {
    body = (
      <Text variant="display" color={colors.ink} style={{ fontSize: s * 0.7, lineHeight: s * 0.85 }} center>
        {option.glyph}
      </Text>
    );
  } else {
    const word = option.word ?? '';
    const coloured = colourOf(word);
    const thing = coloured?.thing ?? word;
    const shape = SHAPES.has(thing.toLowerCase()) ? thing.toLowerCase() : null;
    const slug = slugCandidates(word).find((c) => hasIllustration(c)) ?? slugCandidates(thing).find((c) => hasIllustration(c));
    const tint = option.tint ?? (option.silhouette ? '#5A5F73' : undefined);
    const art =
      shape && !hasIllustration(shape) ? (
        <ShapeArt shape={shape} size={s} fill={tint ?? (coloured ? COLOR_HEX[coloured.colour]! : SHAPE_FILL)} />
      ) : slug ? (
        <Illustration slug={slug} size={s} label={word} silhouette={option.silhouette || !!option.tint} silhouetteColor={tint} />
      ) : (
        <Placeholder size={s} label={option.label ?? word} />
      );
    body =
      coloured && slug && !option.silhouette ? (
        <View style={[styles.disc, { width: s, height: s, borderRadius: s / 2, backgroundColor: COLOR_HEX[coloured.colour] }]}>
          <Illustration slug={slug} size={s * 0.78} label={word} />
        </View>
      ) : (
        art
      );
  }
  const stretched =
    option.stretchX !== undefined || option.stretchY !== undefined
      ? { transform: [{ scaleX: option.stretchX ?? 1 }, { scaleY: option.stretchY ?? 1 }] }
      : null;
  return (
    <View style={styles.box}>
      <View style={[stretched, option.faded && styles.faded]}>{body}</View>
      {option.label && !option.color ? (
        <Text variant="bodyStrong" center numberOfLines={2} style={{ maxWidth: Math.max(96, s) }}>
          {option.label}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 4 },
  dot: { borderWidth: 4, borderColor: colors.ink },
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.ink },
  faded: { opacity: 0.25 },
});
