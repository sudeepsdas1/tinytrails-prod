import { Illustration } from '@tinytrails/art';
import { level1Months, level1Outline } from '@tinytrails/content';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner, Text } from '@/components/ui';
import { selectDays, totalToffees, useLevel1Progress } from '@/features/level1/progress';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { computeStreak } from '@/features/progress/streak';
import { syncProgress } from '@/features/progress/sync';
import { courseDay, nextDayToPlay } from '@/features/progress/unlock';
import { BottomBar } from '@/features/nav/BottomBar';
import { ForestTrail } from '@/features/trail/ForestTrail';
import { toyModelFor, type ToyModel } from '@/features/trail3d/presents';
import { canTry3d, markBroken, markStarting } from '@/features/trail3d/safety';
import { SafeArea } from '@/components/SafeArea';
import { MuteButton } from '@/features/level1/Controls';
import { clock } from '@/lib/clock';
import { WEEKLY_UNLOCK } from '@/lib/env';
import { colors, fonts, radius, shadows, spacing } from '@/theme/tokens';

type Trail3DType = typeof import('@/features/trail3d/Trail3D').Trail3D;
// Capitalised on purpose: the React Compiler may inline this into JSX, and a lower-case JSX tag
// is treated as a native element ("trail3d"), which crashed the 3D trail in release builds.
let Trail3DComponent: Trail3DType | null = null;
/**
 * The 3D trail (three.js, expo-gl and, through expo-gl, Reanimated) is loaded only after the
 * crash-loop guard says this phone may try it, so a native problem there can never stop the app
 * from opening.
 */
function loadTrail3D(): Trail3DType | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Trail3DComponent ??= (require('@/features/trail3d/Trail3D') as typeof import('@/features/trail3d/Trail3D')).Trail3D;
    return Trail3DComponent;
  } catch {
    return null;
  }
}

/** Height of the slim bar at the top of the trail. */
const HEADER_HEIGHT = 52;

const THEMES = Object.fromEntries(level1Months.map((m) => [m.month, m.theme]));
/**
 * The month toys (the same ones as in Memories) wait on the trail as 3D presents on the last day
 * of each month: day 30, 60, ...
 */
const PRESENTS = new Map<number, ToyModel>(level1Months.map((m) => [m.month * 30 - 1, toyModelFor(m.toy)]));
const presentAt = (index: number) => PRESENTS.get(index) ?? null;
/** With the weekly rule on, days 1 to 7 open on course day 1, 8 to 14 on day 8, and so on. */
const opensOnDay = (day: number) => Math.floor((day - 1) / 7) * 7 + 1;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { active } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
  const level1Days = useLevel1Progress(selectDays(active?.id));
  const [notice, setNotice] = useState<string | null>(null);
  // The flat trail is used until this phone is known to draw the 3D one safely (see safety.ts).
  const [mode, setMode] = useState<'checking' | '3d' | 'flat'>('checking');
  const flat = mode !== '3d';
  const goFlat = (reason: string) => {
    void markBroken(reason);
    setMode('flat');
  };
  // The 3D trail stops drawing while a day or another screen is open on top of home.
  const focused = useIsFocused();
  useEffect(() => {
    let live = true;
    void (async () => {
      let ok = await canTry3d();
      if (ok) {
        await markStarting();
        ok = loadTrail3D() !== null;
        if (!ok) void markBroken('The 3D code could not be loaded.');
      }
      if (live) setMode(ok ? '3d' : 'flat');
    })();
    return () => {
      live = false;
    };
  }, []);

  const childId = active?.id;
  useEffect(() => {
    if (childId) void syncProgress(childId);
  }, [childId]);

  const today = clock.today();
  const current = active ? (devDay ?? courseDay(active.start_date, today)) : 1;
  // Level 1 is the only content for now (Level 2 is hidden), so days are always stored under level 1.
  const done = useMemo(() => {
    const set = new Set(Object.keys(progress.days));
    return (d: number) => set.has(dayKey(1, d));
  }, [progress.days]);
  const isOpen = (d: number) => !WEEKLY_UNLOCK || opensOnDay(d) <= current;
  const total = level1Outline.length;
  const openUpTo = WEEKLY_UNLOCK ? Math.min(total, Math.ceil(current / 7) * 7) : total;
  const next = nextDayToPlay(openUpTo, done, total);
  const toffees = totalToffees(level1Days);
  const localStreak = computeStreak(
    Object.values(progress.days).map((d) => d.completedOn),
    today,
  ).current;
  const serverStreak = useProgressStore((s) => (active ? s.serverStreak[active.id] : undefined));
  const streak = serverStreak?.today === today ? serverStreak.current : localStreak;

  if (!active) return null;
  const Trail3DView = Trail3DComponent;
  const open = (d: number) => {
    setNotice(null);
    router.push(`/day/${d}`);
  };
  const locked = (d: number) => setNotice(`Day ${d} opens soon. Come back then!`);

  // One slim bar along the top: sound on the left, then the name, streak and toffees.
  const header = (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
      <MuteButton size={HEADER_HEIGHT} />
      <View style={styles.bar}>
        <Text style={styles.hello} accessibilityRole="header" numberOfLines={1}>
          Hi, {active.first_name}!
        </Text>
        <View style={[styles.chip, styles.chipStreak]} accessibilityLabel={`${streak} day streak`}>
          <Illustration slug="flame" size={24} />
          <Text style={styles.chipText}>{streak}</Text>
        </View>
        <View style={[styles.chip, styles.chipToffee]} accessibilityLabel={`${toffees} toffees`}>
          <Illustration slug="toffee" size={26} />
          <Text style={styles.chipText}>{toffees}</Text>
        </View>
      </View>
    </View>
  );
  const headerBottom = insets.top + spacing.sm + HEADER_HEIGHT + spacing.sm;

  return (
    <View style={styles.root}>
      {mode === 'checking' ? (
        <View style={styles.root} />
      ) : flat || !Trail3DView ? (
        <ForestTrail
          key={active.id}
          outline={level1Outline}
          themes={THEMES}
          buddy={active.buddy}
          nextDay={next}
          isDone={done}
          isOpen={isOpen}
          header={<View style={{ height: headerBottom }} />}
          onOpen={open}
          onLocked={locked}
        />
      ) : (
        <SafeArea
          name="trail3d"
          fallback={null}
          onError={(e) => goFlat(`Screen error: ${e.message}`.slice(0, 200))}
        >
          <Trail3DView
            key={active.id}
            outline={level1Outline}
            themes={THEMES}
            buddy={active.buddy}
            childId={active.id}
            nextDay={next}
            isDone={done}
            isOpen={isOpen}
            topInset={headerBottom}
            presentAt={presentAt}
            onOpen={open}
            onLocked={locked}
            paused={!focused}
            onFail={() => setMode('flat')}
          />
        </SafeArea>
      )}
      <View style={styles.top} pointerEvents="box-none">
        {header}
        {notice ? (
          <View style={styles.notice}>
            <Banner tone="info" message={notice} />
          </View>
        ) : null}
      </View>
      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  bar: {
    flex: 1,
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFFF0',
    ...shadows.card,
  },
  hello: { flex: 1, fontFamily: fonts.extrabold, fontSize: 19, lineHeight: 24, color: colors.text },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 40,
    paddingLeft: 6,
    paddingRight: 10,
    borderRadius: radius.pill,
  },
  chipStreak: { backgroundColor: '#FFEBD6' },
  chipToffee: { backgroundColor: '#F3E6DA' },
  chipText: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 22, color: colors.text },
  notice: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
});
