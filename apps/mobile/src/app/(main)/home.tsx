import { level1Months, level1Outline } from '@tinytrails/content';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner } from '@/components/ui';
import { useActiveChild } from '@/features/profiles/hooks';
import { dayKey, selectChildProgress, useProgressStore } from '@/features/progress/store';
import { syncProgress } from '@/features/progress/sync';
import { courseDay, nextDayToPlay } from '@/features/progress/unlock';
import { BottomBar } from '@/features/nav/BottomBar';
import { PlayTodayButton } from '@/features/nav/PlayTodayButton';
import { TOP_BAR_HEIGHT, TopBar } from '@/features/nav/TopBar';
import { ForestTrail } from '@/features/trail/ForestTrail';
import { toyModelFor, type ToyModel } from '@/features/trail3d/presents';
import { canTry3d, markBroken, markStarting } from '@/features/trail3d/safety';
import { CloudButton, GrownUpsButton } from '@/features/stories/TrailButtons';
import { SafeArea } from '@/components/SafeArea';
import { clock } from '@/lib/clock';
import { WEEKLY_UNLOCK } from '@/lib/env';
import { colors, spacing } from '@/theme/tokens';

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
    Trail3DComponent ??= (
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@/features/trail3d/Trail3D') as typeof import('@/features/trail3d/Trail3D')
    ).Trail3D;
    return Trail3DComponent;
  } catch {
    return null;
  }
}

const THEMES = Object.fromEntries(level1Months.map((m) => [m.month, m.theme]));
/**
 * The month toys (the same ones as in Memories) wait on the trail as 3D presents on the last day
 * of each month: day 30, 60, ...
 */
const PRESENTS = new Map<number, ToyModel>(
  level1Months.map((m) => [m.month * 30 - 1, toyModelFor(m.toy)]),
);
const presentAt = (index: number) => PRESENTS.get(index) ?? null;
/** With the weekly rule on, days 1 to 7 open on course day 1, 8 to 14 on day 8, and so on. */
const opensOnDay = (day: number) => Math.floor((day - 1) / 7) * 7 + 1;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { active } = useActiveChild();
  const progress = useProgressStore(selectChildProgress(active?.id));
  const devDay = useProgressStore((s) => (active ? s.devCourseDay[active.id] : undefined));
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

  if (!active) return null;
  const Trail3DView = Trail3DComponent;
  const open = (d: number) => {
    setNotice(null);
    router.push(`/day/${d}`);
  };
  const locked = (d: number) => setNotice(`Day ${d} opens soon. Come back then!`);

  // One slim bar along the top: sound on the left, then the name, streak and toffees.
  const header = (
    <View style={styles.header} pointerEvents="box-none">
      <TopBar paddingTop={insets.top + spacing.sm} />
    </View>
  );
  const headerBottom = insets.top + spacing.sm + TOP_BAR_HEIGHT + spacing.sm;

  return (
    <View style={styles.root}>
      <View style={styles.trail}>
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
          {/* Stories and Rhymes on the left, a small grown-ups button on the right. */}
          <View style={styles.extras} pointerEvents="box-none">
            <CloudButton onPress={() => router.push('/stories')} />
            <GrownUpsButton onPress={() => router.push('/grownups')} />
          </View>
          {notice ? (
            <View style={styles.notice}>
              <Banner tone="info" message={notice} />
            </View>
          ) : null}
        </View>
        {/* One tap to today's day, bottom right (the "back to today" button sits just above it). */}
        {mode !== 'checking' ? (
          <View style={styles.play} pointerEvents="box-none">
            <PlayTodayButton day={next} onPress={() => open(next)} />
          </View>
        ) : null}
      </View>
      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  trail: { flex: 1 },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  play: { position: 'absolute', right: spacing.lg, bottom: spacing.md },
  header: { paddingHorizontal: spacing.lg },
  notice: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  extras: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: spacing.md },
});
