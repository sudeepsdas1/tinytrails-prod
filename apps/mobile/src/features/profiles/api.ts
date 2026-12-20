import { getSupabase } from '@/lib/supabase';
import { checkAge, type Level } from '@/features/onboarding/age';
import {
  CONSENT_VERSION,
  type Buddy,
  type OnboardingDraft,
  type ParentRole,
} from '@/features/onboarding/store';
import type { VoiceAccent, VoiceSpeed } from '@/features/voice/speak';

export interface ChildProfile {
  id: string;
  first_name: string;
  birth_month: number;
  birth_year: number;
  buddy: Buddy;
  level: Level;
  start_date: string;
}

export interface ParentSettings {
  role: ParentRole;
  voice_accent: VoiceAccent;
  voice_speed: VoiceSpeed;
}

export interface ReminderSettings {
  enabled: boolean;
  local_time: string; // "HH:MM:SS" from Postgres
}

const CHILD_COLUMNS = 'id, first_name, birth_month, birth_year, buddy, level, start_date';

export async function listChildren(): Promise<ChildProfile[]> {
  const { data, error } = await getSupabase()
    .from('child_profiles')
    .select(CHILD_COLUMNS)
    .is('archived_at', null)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ChildProfile[];
}

export interface NewChild {
  name: string;
  month: number;
  year: number;
  buddy: Buddy;
  level: Level;
}

export async function createChild(parentId: string, child: NewChild): Promise<ChildProfile> {
  const { data, error } = await getSupabase()
    .from('child_profiles')
    .insert({
      parent_id: parentId,
      first_name: child.name.trim(),
      birth_month: child.month,
      birth_year: child.year,
      buddy: child.buddy,
      level: child.level,
    })
    .select(CHILD_COLUMNS)
    .single();
  if (error) throw error;
  return data as ChildProfile;
}

export async function updateChild(childId: string, child: NewChild): Promise<void> {
  const { error } = await getSupabase()
    .from('child_profiles')
    .update({
      first_name: child.name.trim(),
      birth_month: child.month,
      birth_year: child.year,
      buddy: child.buddy,
      level: child.level,
    })
    .eq('id', childId);
  if (error) throw error;
}

/** Deletes the profile; its progress, streak and opt-in rows go with it (on delete cascade). */
export async function deleteChild(childId: string): Promise<void> {
  const { error } = await getSupabase().from('child_profiles').delete().eq('id', childId);
  if (error) throw error;
}

export async function updateChildLevel(childId: string, level: Level): Promise<void> {
  const { error } = await getSupabase().from('child_profiles').update({ level }).eq('id', childId);
  if (error) throw error;
}

export async function getParentSettings(parentId: string): Promise<ParentSettings> {
  const { data, error } = await getSupabase()
    .from('parents')
    .select('role, voice_accent, voice_speed')
    .eq('id', parentId)
    .single();
  if (error) throw error;
  return data as ParentSettings;
}

export async function saveParentSettings(
  parentId: string,
  patch: Partial<ParentSettings>,
): Promise<void> {
  const { error } = await getSupabase().from('parents').update(patch).eq('id', parentId);
  if (error) throw error;
}

export async function getReminder(parentId: string): Promise<ReminderSettings> {
  const { data, error } = await getSupabase()
    .from('reminder_settings')
    .select('enabled, local_time')
    .eq('parent_id', parentId)
    .single();
  if (error) throw error;
  return data as ReminderSettings;
}

export async function saveReminder(
  parentId: string,
  patch: { enabled?: boolean; local_time?: string },
): Promise<void> {
  const { error } = await getSupabase()
    .from('reminder_settings')
    .update(patch)
    .eq('parent_id', parentId);
  if (error) throw error;
}

/** Saves everything collected during onboarding after the parent has signed in. */
export async function finalizeOnboarding(
  parentId: string,
  draft: OnboardingDraft,
): Promise<ChildProfile> {
  const age = checkAge(draft.birthMonth, draft.birthYear);
  if (age.status !== 'ok' || !draft.birthMonth || !draft.birthYear) {
    throw new Error('The birthday is not valid.');
  }
  if (!draft.consented) throw new Error('Consent is required.');
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  await saveParentSettings(parentId, {
    role: draft.role,
    voice_accent: draft.voiceAccent,
    voice_speed: draft.voiceSpeed,
  });
  const supabase = getSupabase();
  const { error } = await supabase
    .from('parents')
    .update({ timezone, consented_at: new Date().toISOString(), consent_version: CONSENT_VERSION })
    .eq('id', parentId);
  if (error) throw error;
  await saveReminder(parentId, { enabled: draft.reminderEnabled, local_time: draft.reminderTime });
  return createChild(parentId, {
    name: draft.childName,
    month: draft.birthMonth,
    year: draft.birthYear,
    buddy: draft.buddy,
    level: age.level,
  });
}
