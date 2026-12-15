import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type LevelNumber = 1 | 2;

export interface DayRecord {
  level: LevelNumber;
  day: number;
  /** Local calendar date the chapter was finished, "YYYY-MM-DD". */
  completedOn: string;
  completedAt: string;
  stars: number;
  /** Parent summary text with the child's name filled in. */
  summary: string;
  synced: boolean;
}

export interface TopicRecord {
  topicId: string;
  revisionDone: boolean;
  activityDone: boolean;
  parentCard: 'done' | 'later' | null;
  missedItems: string[];
  updatedAt: string;
  synced: boolean;
}

export interface ChildProgress {
  days: Record<string, DayRecord>;
  topics: Record<string, TopicRecord>;
}

export const dayKey = (level: LevelNumber, day: number) => `${level}:${day}`;
const empty = (): ChildProgress => ({ days: {}, topics: {} });

interface ProgressState {
  byChild: Record<string, ChildProgress>;
  /** Testing aid: pretend the child is on this course day (grown-ups > Testing tools). */
  devCourseDay: Record<string, number | undefined>;
  /** Last streak the server reported, with the date it was calculated for. */
  serverStreak: Record<string, { current: number; longest: number; today: string } | undefined>;
  saveTopic: (childId: string, record: TopicRecord) => void;
  saveDay: (childId: string, record: DayRecord) => void;
  markSynced: (childId: string, dayKeys: string[], topicIds: string[]) => void;
  setServerStreak: (
    childId: string,
    streak: { current: number; longest: number; today: string },
  ) => void;
  setDevCourseDay: (childId: string, day: number | undefined) => void;
  resetChild: (childId: string) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      byChild: {},
      devCourseDay: {},
      serverStreak: {},
      setServerStreak: (childId, streak) =>
        set((s) => ({ serverStreak: { ...s.serverStreak, [childId]: streak } })),
      saveTopic: (childId, record) =>
        set((s) => {
          const cur = s.byChild[childId] ?? empty();
          return {
            byChild: {
              ...s.byChild,
              [childId]: { ...cur, topics: { ...cur.topics, [record.topicId]: record } },
            },
          };
        }),
      saveDay: (childId, record) =>
        set((s) => {
          const cur = s.byChild[childId] ?? empty();
          const key = dayKey(record.level, record.day);
          // Replaying a finished day keeps the first finish date and the best star count.
          const prev = cur.days[key];
          const merged: DayRecord = prev
            ? {
                ...record,
                completedOn: prev.completedOn,
                completedAt: prev.completedAt,
                stars: Math.max(prev.stars, record.stars),
                synced: prev.synced && prev.stars >= record.stars,
              }
            : record;
          return {
            byChild: { ...s.byChild, [childId]: { ...cur, days: { ...cur.days, [key]: merged } } },
          };
        }),
      markSynced: (childId, dayKeys, topicIds) =>
        set((s) => {
          const cur = s.byChild[childId];
          if (!cur) return s;
          const days = { ...cur.days };
          for (const k of dayKeys) {
            const d = days[k];
            if (d) days[k] = { ...d, synced: true };
          }
          const topics = { ...cur.topics };
          for (const id of topicIds) {
            const t = topics[id];
            if (t) topics[id] = { ...t, synced: true };
          }
          return { byChild: { ...s.byChild, [childId]: { days, topics } } };
        }),
      setDevCourseDay: (childId, day) =>
        set((s) => ({ devCourseDay: { ...s.devCourseDay, [childId]: day } })),
      resetChild: (childId) =>
        set((s) => ({
          byChild: { ...s.byChild, [childId]: empty() },
          devCourseDay: { ...s.devCourseDay, [childId]: undefined },
        })),
    }),
    { name: 'tinytrails-progress-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

const NO_PROGRESS: ChildProgress = empty();
export const selectChildProgress =
  (childId: string | undefined) =>
  (s: ProgressState): ChildProgress =>
    (childId ? s.byChild[childId] : undefined) ?? NO_PROGRESS;
