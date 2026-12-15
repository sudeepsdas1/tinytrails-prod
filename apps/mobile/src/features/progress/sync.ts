import { env } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';
import { dayKey, useProgressStore, type TopicRecord } from './store';

let running: Promise<boolean> | null = null;

/**
 * Pushes anything not yet on the server. Upserts on the table keys, so repeating it is safe.
 * Returns true when everything is synced. Failures (offline, signed out) leave records queued.
 */
export function syncProgress(childId: string): Promise<boolean> {
  running ??= push(childId).finally(() => {
    running = null;
  });
  return running;
}

async function push(childId: string): Promise<boolean> {
  const progress = useProgressStore.getState().byChild[childId];
  if (!progress) return true;
  const topics = Object.values(progress.topics).filter((t) => !t.synced);
  const days = Object.values(progress.days).filter((d) => !d.synced);
  if (topics.length === 0 && days.length === 0) return true;

  try {
    const supabase = getSupabase();
    if (env.apiBaseUrl) {
      // Preferred path: the API stores progress and returns the server's streak (the source of truth).
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) return false;
      const res = await fetch(
        `${env.apiBaseUrl.replace(/\/$/, '')}/v1/profiles/${childId}/progress`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            days: days.map((d) => ({
              level: d.level,
              day: d.day,
              completed_at: d.completedAt,
              stars: d.stars,
            })),
            topics: topics.map((t: TopicRecord) => ({
              topic_id: t.topicId,
              revision_done: t.revisionDone,
              activity_done: t.activityDone,
              parent_card_status: t.parentCard,
              missed_items: t.missedItems,
              client_updated_at: t.updatedAt,
            })),
          }),
        },
      );
      if (!res.ok) throw new Error(`API ${res.status}`);
      const body = (await res.json()) as {
        streak: { current: number; longest: number; today: string };
      };
      useProgressStore.getState().setServerStreak(childId, body.streak);
    } else if (topics.length > 0) {
      const { error } = await supabase.from('topic_results').upsert(
        topics.map((t: TopicRecord) => ({
          profile_id: childId,
          topic_id: t.topicId,
          revision_done: t.revisionDone,
          activity_done: t.activityDone,
          parent_card_status: t.parentCard,
          missed_items: t.missedItems,
          client_updated_at: t.updatedAt,
        })),
        { onConflict: 'profile_id,topic_id' },
      );
      if (error) throw error;
    }
    if (!env.apiBaseUrl && days.length > 0) {
      const { error } = await supabase.from('day_progress').upsert(
        days.map((d) => ({
          profile_id: childId,
          level: d.level,
          day: d.day,
          completed_at: d.completedAt,
          stars: d.stars,
          client_updated_at: d.completedAt,
        })),
        { onConflict: 'profile_id,level,day' },
      );
      if (error) throw error;
    }
    useProgressStore.getState().markSynced(
      childId,
      days.map((d) => dayKey(d.level, d.day)),
      topics.map((t) => t.topicId),
    );
    return true;
  } catch {
    return false;
  }
}
