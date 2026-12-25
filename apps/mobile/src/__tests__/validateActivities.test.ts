import { hasIllustration } from '@tinytrails/art';
import { level1Months, level1Outline, level1Skills, loadLevel1Month, storyItems } from '@tinytrails/content';
import { clipKey } from '@/features/audio/lines';
import { reportMarkdown, validateActivities } from '@/features/level1/validate';

// The recording list is committed; the recorded clips (tools/voice/out) are not, so CI checks the list only.
const lines = require('../../../../tools/voice/h2/lines.json') as { text: string }[];

/** All 360 days, built the way the app builds them (tools/validate-activities.ts writes the full report). */
describe('Level 1 activity validation', () => {
  const months = [...new Set(level1Outline.map((d) => d.month))];
  const result = validateActivities({
    days: months.flatMap((m) => loadLevel1Month(m)),
    months: level1Months,
    skills: level1Skills,
    hasArt: hasIllustration,
    voiceKeys: new Set(lines.map((l) => clipKey(l.text))),
    stories: storyItems,
  });

  it('checks every day', () => {
    expect(result.days).toBe(360);
    expect(result.activities).toBeGreaterThan(2000);
  });

  it('finds no problems', () => {
    if (result.problems.length > 0) console.log(reportMarkdown(result, 'Problems'));
    expect(result.problems).toEqual([]);
  });

  it('flags a count whose picture shows a different number', () => {
    const day = loadLevel1Month(1).find((d) => d.journeyDay === 4)!;
    const bad = validateActivities({
      days: [day],
      months: level1Months,
      skills: level1Skills,
      // Without the single-duck picture, the tile falls back to "ducks" (a group of three).
      hasArt: (slug) => slug !== 'duck' && hasIllustration(slug),
    });
    expect(bad.problems.some((p) => p.check === 'count' && p.where.includes('Count the ducks'))).toBe(true);
  });
});
