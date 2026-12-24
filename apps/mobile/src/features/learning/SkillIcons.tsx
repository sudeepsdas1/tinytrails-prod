import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import { colors, fonts } from '@/theme/tokens';

const INK = '#2B2D42';

/** The app's palette for each colour the curriculum teaches (how a colour dot is painted). */
export const COLOUR_HEX: Record<string, string> = {
  red: '#FF6B6B',
  blue: '#5BC0EB',
  yellow: '#FFC93C',
  green: '#7BD389',
  orange: '#FF9F1C',
  purple: '#9B5DE5',
  pink: '#F15BB5',
  brown: '#A9714B',
  black: '#2B2D42',
  white: '#FFFFFF',
  grey: '#9AA0A6',
};

/** A small shape outline, filled when met. */
export function ShapeIcon({ shape, met, size = 34 }: { shape: string; met: boolean; size?: number }) {
  const fill = met ? '#FFC93C' : '#F3EBDF';
  const stroke = met ? INK : '#CFC3B3';
  const p = { fill, stroke, strokeWidth: 3, strokeLinejoin: 'round' as const };
  let body;
  switch (shape) {
    case 'circle':
      body = <Circle cx={20} cy={20} r={15} {...p} />;
      break;
    case 'square':
      body = <Rect x={6} y={6} width={28} height={28} rx={3} {...p} />;
      break;
    case 'triangle':
      body = <Polygon points="20,5 35,33 5,33" {...p} />;
      break;
    case 'rectangle':
      body = <Rect x={3} y={10} width={34} height={20} rx={3} {...p} />;
      break;
    case 'oval':
      body = <Ellipse cx={20} cy={20} rx={16} ry={11} {...p} />;
      break;
    case 'star':
      body = <Polygon points="20,4 24.5,15 36,15.5 27,23 30,35 20,28.5 10,35 13,23 4,15.5 15.5,15" {...p} />;
      break;
    case 'heart':
      body = <Path d="M20 34 C8 25 4 18 6 12 C8 6 16 5 20 11 C24 5 32 6 34 12 C36 18 32 25 20 34 Z" {...p} />;
      break;
    case 'diamond':
      body = <Polygon points="20,4 34,20 20,36 6,20" {...p} />;
      break;
    default:
      body = <Circle cx={20} cy={20} r={15} {...p} />;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessibilityLabel={shape}>
      {body}
    </Svg>
  );
}

/** A colour dot, full when met, a pale ring when still to come. */
export function ColourDot({ colour, met, size = 30 }: { colour: string; met: boolean; size?: number }) {
  return (
    <View
      accessibilityLabel={colour}
      style={[
        styles.dot,
        { width: size, height: size, borderRadius: size / 2 },
        met ? { backgroundColor: COLOUR_HEX[colour] ?? colors.border, borderColor: colour === 'white' ? '#CFC3B3' : 'transparent' } : styles.dotLater,
      ]}
    />
  );
}

/** A letter or number tile, bright when met. */
export function Tile({ label, met, well }: { label: string; met: boolean; well?: boolean }) {
  return (
    <View style={[styles.tile, met ? styles.tileMet : styles.tileLater]} accessibilityLabel={met ? `${label}, met` : label}>
      <Text style={[styles.tileText, !met && styles.tileTextLater]}>{label}</Text>
      {well ? <View style={styles.well} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderWidth: 2 },
  dotLater: { backgroundColor: 'transparent', borderColor: '#E3D8C8', borderStyle: 'dashed' },
  tile: { width: 30, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  tileMet: { backgroundColor: '#FFE0B2', borderWidth: 2, borderColor: '#F0A955' },
  tileLater: { backgroundColor: '#F7F1E8' },
  tileText: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.text },
  tileTextLater: { color: '#C9BCAA' },
  well: { position: 'absolute', right: -3, top: -3, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.success, borderWidth: 2, borderColor: colors.white },
});
