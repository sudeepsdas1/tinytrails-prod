import { apiFetch } from '@/lib/api';

export interface Explorer {
  nickname: string;
  buddy: string;
  days_done: number;
  streak: number;
  sample: boolean;
}

export async function fetchExplorers(): Promise<Explorer[]> {
  const res = await apiFetch('/v1/explorers');
  if (!res.ok) throw new Error('Could not load the Explorers board.');
  return (await res.json()) as Explorer[];
}

export async function joinBoard(profileId: string, nickname: string): Promise<void> {
  const res = await apiFetch(`/v1/profiles/${profileId}/explorer`, {
    method: 'PUT',
    body: JSON.stringify({ nickname }),
  });
  if (!res.ok)
    throw new Error('Could not join the board. Use 2 to 20 letters, numbers, spaces, _ or -.');
}

export async function leaveBoard(profileId: string): Promise<void> {
  const res = await apiFetch(`/v1/profiles/${profileId}/explorer`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Could not leave the board.');
}
