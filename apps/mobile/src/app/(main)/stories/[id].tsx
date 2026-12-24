import { getStoryItem } from '@tinytrails/content';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { track } from '@/features/analytics/analytics';
import { useActiveChild } from '@/features/profiles/hooks';
import { STORY_ART } from '@/features/stories/art.generated';
import { StoryPlayer } from '@/features/stories/StoryPlayer';
import { useStoryStore } from '@/features/stories/store';

export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { active } = useActiveChild();
  const item = id ? getStoryItem(id) : null;
  const art = id ? STORY_ART[id] : undefined;
  const childId = active?.id;

  const onFinished = useCallback(() => {
    if (!childId || !item) return;
    useStoryStore.getState().finish(childId, item.id);
    // Anonymous count only: which item, never who.
    track({ name: 'story_finished', params: { kind: item.kind, item: item.id.replace(/-/g, '_') } });
  }, [childId, item]);
  const onAnswered = useCallback(
    () => (childId && item ? useStoryStore.getState().answer(childId, item.id) : false),
    [childId, item],
  );

  if (!item || !art || !active) return <Redirect href="/stories" />;
  return (
    <StoryPlayer
      key={item.id}
      item={item}
      art={art}
      buddy={active.buddy}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/stories'))}
      onFinished={onFinished}
      onAnswered={onAnswered}
    />
  );
}
