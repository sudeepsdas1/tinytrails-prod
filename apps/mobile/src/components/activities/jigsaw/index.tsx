import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ContentImage } from '@/components/ContentImage';
import { colors, radius, spacing } from '@/theme/tokens';
import { Frame } from '../kit/Frame';
import { useFeedback, useLater, useSayOnShow } from '../kit/hooks';
import { itemsOf, rng, shuffled, slugify } from '../kit/items';
import { num, str } from '../kit/params';
import type { ActivityProps } from '../types';

const SIZE = 300;

export function gridFor(pieces: number): { cols: number; rows: number } {
  if (pieces <= 2) return { cols: 2, rows: 1 };
  if (pieces === 3) return { cols: 3, rows: 1 };
  if (pieces <= 4) return { cols: 2, rows: 2 };
  if (pieces <= 6) return { cols: 3, rows: 2 };
  if (pieces <= 9) return { cols: 3, rows: 3 };
  return { cols: 3, rows: 4 };
}

function Piece({
  image,
  label,
  index,
  cols,
  rows,
  scale = 1,
}: {
  image: string;
  label: string;
  index: number;
  cols: number;
  rows: number;
  scale?: number;
}) {
  const w = (SIZE / cols) * scale;
  const h = (SIZE / rows) * scale;
  const c = index % cols;
  const r = Math.floor(index / cols);
  return (
    <View style={{ width: w, height: h, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: -c * w, top: -r * h }}>
        <ContentImage image={image} label={label} size={SIZE * scale} />
      </View>
    </View>
  );
}

/** Picture split into pieces. Tap a piece, then its place in the frame. Wrong place: a gentle wobble and try again. */
export function Jigsaw({
  topic,
  say,
  line,
  onDone,
  pieces: piecesOverride,
}: ActivityProps & { pieces?: number }) {
  const pieces = Math.max(2, piecesOverride ?? num(topic.params, 'pieces', 2));
  const { cols, rows } = gridFor(pieces);
  const total = cols * rows;
  const items = useMemo(() => itemsOf(topic), [topic]);
  const wanted = slugify(str(topic.params, 'picture'));
  const pic = items.find((i) => slugify(i.label) === wanted) ??
    (wanted ? { label: str(topic.params, 'picture'), image: `img/${wanted}.jpg` } : items[0]) ?? {
      label: 'puzzle',
      image: 'img/circle.jpg',
    };
  const tray = useMemo(
    () =>
      shuffled(
        Array.from({ length: total }, (_, i) => i),
        rng(topic.id),
      ),
    [total, topic.id],
  );
  const [picked, setPicked] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const { praise, retry } = useFeedback({ say, line, topic });
  const later = useLater();
  const prompt = line(topic.voice.prompt ?? 'Put the pieces back!');
  useSayOnShow(say, prompt);

  const place = (slot: number) => {
    if (picked === null || placed.includes(slot)) return;
    if (picked === slot) {
      const next = [...placed, slot];
      setPlaced(next);
      setPicked(null);
      praise();
      if (next.length === total) later(() => onDone(), 1200);
    } else retry();
  };
  return (
    <Frame caption={prompt} onReplay={() => say(prompt)}>
      <View style={[styles.frame, { width: SIZE, height: SIZE }]}>
        {Array.from({ length: total }, (_, slot) => {
          const done = placed.includes(slot);
          return (
            <Pressable
              key={slot}
              accessibilityRole="button"
              accessibilityLabel={`Spot ${slot + 1}`}
              onPress={() => place(slot)}
              style={{
                position: 'absolute',
                left: (slot % cols) * (SIZE / cols),
                top: Math.floor(slot / cols) * (SIZE / rows),
                width: SIZE / cols,
                height: SIZE / rows,
                borderWidth: done ? 0 : 2,
                borderColor: colors.border,
                borderStyle: 'dashed',
              }}
            >
              {done ? (
                <Piece image={pic.image} label={pic.label} index={slot} cols={cols} rows={rows} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.tray}>
        {tray
          .filter((p) => !placed.includes(p))
          .map((p) => (
            <Pressable
              key={p}
              accessibilityRole="button"
              accessibilityLabel={`Puzzle piece`}
              accessibilityState={{ selected: picked === p }}
              onPress={() => setPicked(p)}
              style={[styles.piece, picked === p && styles.picked]}
            >
              <Piece
                image={pic.image}
                label={pic.label}
                index={p}
                cols={cols}
                rows={rows}
                scale={0.7}
              />
            </Pressable>
          ))}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    backgroundColor: colors.peach,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  tray: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  piece: {
    borderWidth: 4,
    borderColor: colors.border,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  picked: { borderColor: colors.primary },
});
