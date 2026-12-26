import { Illustration, Placeholder, hasIllustration, tone } from '@tinytrails/art';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Text } from '@/components/ui';
import { ToyBlock } from '@/features/ui3d/ToyBlock';
import { colors } from '@/theme/tokens';
import { artSlugFor, COLOR_HEX, colourOf, type Option } from './derive';

const INK = '#2B2D42';
const SHAPE_FILL = '#FFC93C';

/** Simple shapes drawn in code (the shape cards need exact geometry). */
function ShapeArt({ shape, size, fill }: { shape: string; size: number; fill: string }) {
  // the same soft round light as the illustrations, so a shape looks like a little toy
  const id = `shape-${fill.replace('#', '')}`;
  const s = { stroke: INK, strokeWidth: 6, fill: `url(#${id})` };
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
      <Defs>
        <RadialGradient id={id} cx="34%" cy="28%" r="82%" fx="30%" fy="22%">
          <Stop offset="0%" stopColor={tone(fill, 0.52)} />
          <Stop offset="50%" stopColor={fill} />
          <Stop offset="100%" stopColor={tone(fill, -0.3)} />
        </RadialGradient>
      </Defs>
      {body}
    </Svg>
  );
}
const SHAPES = new Set(['circle', 'square', 'rectangle', 'triangle', 'oval', 'diamond', 'star', 'heart']);

/**
 * Toys that come in any colour. "blue ball" is the one-colour ball painted blue (its body and its
 * darker side), so the colour is the thing itself, not a disc behind it. Everything else that has
 * a colour in its name has that colour already ("red apple", "black crow") and is drawn as it is.
 */
const TINTABLE: Record<string, { slug: string; base: string; shade: string }> = {
  ball: { slug: 'ball_plain', base: '#FF6B6B', shade: '#D94F4F' },
  car: { slug: 'car', base: '#FF6B6B', shade: '#D94F4F' },
  balloon: { slug: 'balloon', base: '#F15BB5', shade: '#CC3F93' },
  cap: { slug: 'cap', base: '#FF6B6B', shade: '#D94F4F' },
  umbrella: { slug: 'umbrella', base: '#FF6B6B', shade: '#D94F4F' },
};
/** Body and darker side for each paint colour. */
const PAINT: Record<string, [string, string]> = {
  red: ['#FF6B6B', '#D94F4F'],
  blue: ['#5BC0EB', '#3A9BC9'],
  yellow: ['#FFC93C', '#E6A800'],
  green: ['#7BD389', '#4FAF63'],
  purple: ['#9B5DE5', '#7A3FC4'],
  pink: ['#F15BB5', '#CC3F93'],
  orange: ['#FF9F1C', '#E07F00'],
  brown: ['#A9714B', '#82532F'],
  black: ['#3A3D52', '#23253A'],
  white: ['#FFFFFF', '#E3E6EC'],
  grey: ['#9AA0A6', '#767C84'],
  gray: ['#9AA0A6', '#767C84'],
};

/** The tinted toy for "blue ball", or null when the word is not a colour plus a tintable toy. */
export function tintFor(word: string): { slug: string; colours: Record<string, string> } | null {
  const coloured = colourOf(word);
  if (!coloured) return null;
  const toy = TINTABLE[coloured.thing.trim().toLowerCase()];
  const paint = PAINT[coloured.colour];
  if (!toy || !paint || !hasIllustration(toy.slug)) return null;
  return { slug: toy.slug, colours: { [toy.base]: paint[0], [toy.shade]: paint[1] } };
}

/**
 * The picture for one option: an illustration, a letter or number on a 3D toy block, a colour disc
 * or a shape.
 * Handles shadows (silhouette), pale "empty" pictures, stretched tall/short ones and coloured
 * toys ("blue ball" is a ball painted blue). Missing art shows a labelled placeholder, never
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
    // letters and numbers are chunky 3D toy blocks
    body = <ToyBlock glyph={option.glyph} size={s} />;
  } else {
    const word = option.word ?? '';
    const coloured = colourOf(word);
    const thing = coloured?.thing ?? word;
    const shape = SHAPES.has(thing.toLowerCase()) ? thing.toLowerCase() : null;
    const slug = artSlugFor(word, hasIllustration, option.one);
    const tint = option.tint ?? (option.silhouette ? '#5A5F73' : undefined);
    const art =
      shape && !hasIllustration(shape) ? (
        <ShapeArt shape={shape} size={s} fill={tint ?? (coloured ? COLOR_HEX[coloured.colour]! : SHAPE_FILL)} />
      ) : slug ? (
        <Illustration slug={slug} size={s} label={word} silhouette={option.silhouette || !!option.tint} silhouetteColor={tint} />
      ) : (
        <Placeholder size={s} label={option.label ?? word} />
      );
    const tinted = option.silhouette || option.tint ? null : tintFor(word);
    body = tinted ? <Illustration slug={tinted.slug} size={s} label={word} colours={tinted.colours} /> : art;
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
  faded: { opacity: 0.25 },
});
