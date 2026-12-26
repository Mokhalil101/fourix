import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Result } from './storage';

let client: Promise<SupabaseClient | null> | undefined;
export const getClient = () => (client ??= fetch('/api/game')
  .then((r) => (r.ok ? r.json() : null))
  .then((c) => (c?.url ? createClient(c.url, c.key) : null))
  .catch(() => null));
export const getSession = async () => (await (await getClient())?.auth.getSession())?.data.session ?? null;

export async function saveResult(r: Result & { sec: number }) {
  const session = await getSession();
  if (!session) return;
  await (await getClient())!.from('results').insert({ user_id: session.user.id, mode: r.mode, level: r.level, names: r.names, winner: r.w, seconds: r.sec });
}
export async function remoteResults(): Promise<Result[] | null> {
  if (!(await getSession())) return null;
  const { data, error } = await (await getClient())!.from('results').select('*').order('created_at', { ascending: false }).limit(500);
  return error ? null : data.map((d) => ({ mode: d.mode, level: d.level, names: d.names, w: d.winner, at: Date.parse(d.created_at) }));
}
