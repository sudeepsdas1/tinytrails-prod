import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useSession } from '@/features/auth/session';
import * as api from './api';

interface ActiveChildState {
  activeChildId: string | null;
  setActiveChildId: (id: string | null) => void;
}

export const useActiveChildStore = create<ActiveChildState>()(
  persist(
    (set) => ({ activeChildId: null, setActiveChildId: (id) => set({ activeChildId: id }) }),
    { name: 'tinytrails-active-child-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export function useChildren() {
  const userId = useSession((s) => s.userId);
  return useQuery({ queryKey: ['children', userId], queryFn: api.listChildren, enabled: !!userId });
}

/** The child currently playing: the remembered one if it still exists, otherwise the first. */
export function useActiveChild() {
  const query = useChildren();
  const { activeChildId, setActiveChildId } = useActiveChildStore();
  const children = query.data ?? [];
  const active = children.find((c) => c.id === activeChildId) ?? children[0] ?? null;
  return { ...query, children, active, setActive: setActiveChildId };
}

export function useParentSettings() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['parent-settings', userId],
    queryFn: () => api.getParentSettings(userId as string),
    enabled: !!userId,
  });
  const save = useMutation({
    mutationFn: (patch: Partial<api.ParentSettings>) =>
      api.saveParentSettings(userId as string, patch),
    onSuccess: () => client.invalidateQueries({ queryKey: ['parent-settings', userId] }),
  });
  return { ...query, save };
}

export function useReminder() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['reminder', userId],
    queryFn: () => api.getReminder(userId as string),
    enabled: !!userId,
  });
  const save = useMutation({
    mutationFn: (patch: { enabled?: boolean; local_time?: string }) =>
      api.saveReminder(userId as string, patch),
    onSuccess: () => client.invalidateQueries({ queryKey: ['reminder', userId] }),
  });
  return { ...query, save };
}

export function useAddChild() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  const setActive = useActiveChildStore((s) => s.setActiveChildId);
  return useMutation({
    mutationFn: (child: api.NewChild) => api.createChild(userId as string, child),
    onSuccess: (created) => {
      setActive(created.id);
      return client.invalidateQueries({ queryKey: ['children', userId] });
    },
  });
}

export function useUpdateChild() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, child }: { id: string; child: api.NewChild }) => api.updateChild(id, child),
    onSuccess: () => client.invalidateQueries({ queryKey: ['children', userId] }),
  });
}

export function useRemoveChild() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteChild(id),
    onSuccess: (_void, id) => {
      if (useActiveChildStore.getState().activeChildId === id)
        useActiveChildStore.getState().setActiveChildId(null);
      return client.invalidateQueries({ queryKey: ['children', userId] });
    },
  });
}

export function useSetLevel() {
  const userId = useSession((s) => s.userId);
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, level }: { id: string; level: 1 | 2 }) => api.updateChildLevel(id, level),
    onSuccess: () => client.invalidateQueries({ queryKey: ['children', userId] }),
  });
}
