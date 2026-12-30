import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Actor,
  BillItem,
  BudgetAllocation,
  FamilySettings,
  NotificationItem,
  SavingsGoal,
  Transaction,
  UserAccount,
} from '../types';

export type SyncStatus = 'unconfigured' | 'connecting' | 'synced' | 'syncing' | 'offline' | 'error';

export interface CloudConfig {
  url: string;
  anonKey: string;
  familyId: string;
}

export interface SharedFamilyState {
  accounts: Record<Actor, UserAccount>;
  settings: Omit<FamilySettings, 'theme'>;
  transactions: Transaction[];
  allocations: BudgetAllocation[];
  goals: SavingsGoal[];
  bills: BillItem[];
  notifications: NotificationItem[];
}

export interface RemoteFamilyRow {
  family_id: string;
  state: SharedFamilyState;
  updated_at: string;
  updated_by: string;
}

const CLOUD_CONFIG_KEY = 'cuantopia_cloud_config_v1';
const TABLE_NAME = 'cuantopia_family_state';

export function normalizeSupabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  }
}

export function getEnvCloudDefaults(): { url: string; anonKey: string } {
  return {
    url: normalizeSupabaseUrl((import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''),
    anonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '',
  };
}

export function loadCloudConfig(): CloudConfig {
  const env = getEnvCloudDefaults();
  try {
    const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) {
      return {
        url: env.url,
        anonKey: env.anonKey,
        familyId: 'keluarga-utama',
      };
    }
    const parsed = JSON.parse(raw) as Partial<CloudConfig>;
    return {
      url: normalizeSupabaseUrl(parsed.url ?? '') || env.url,
      anonKey: parsed.anonKey?.trim() || env.anonKey,
      familyId: parsed.familyId?.trim() || 'keluarga-utama',
    };
  } catch {
    return {
      url: env.url,
      anonKey: env.anonKey,
      familyId: 'keluarga-utama',
    };
  }
}

export function saveCloudConfig(config: CloudConfig): CloudConfig {
  const clean: CloudConfig = {
    url: normalizeSupabaseUrl(config.url),
    anonKey: config.anonKey.trim(),
    familyId: config.familyId.trim() || 'keluarga-utama',
  };
  try {
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function isCloudConfigValid(config: CloudConfig): boolean {
  return Boolean(config.url && config.anonKey && config.url.startsWith('https://'));
}

export function createCloudClient(config: CloudConfig): SupabaseClient | null {
  if (!isCloudConfigValid(config)) return null;
  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function pullFamilyState(
  client: SupabaseClient,
  familyId: string
): Promise<{ row: RemoteFamilyRow | null; error: string | null }> {
  const { data, error } = await client
    .from(TABLE_NAME)
    .select('family_id, state, updated_at, updated_by')
    .eq('family_id', familyId)
    .maybeSingle();

  if (error) {
    return { row: null, error: error.message };
  }
  return { row: (data as RemoteFamilyRow | null) ?? null, error: null };
}

export async function pushFamilyState(
  client: SupabaseClient,
  familyId: string,
  state: SharedFamilyState,
  updatedBy: Actor
): Promise<{ updatedAt: string | null; error: string | null }> {
  const nowIso = new Date().toISOString();
  const { error } = await client.from(TABLE_NAME).upsert(
    {
      family_id: familyId,
      state,
      updated_at: nowIso,
      updated_by: updatedBy,
    },
    { onConflict: 'family_id' }
  );

  if (error) {
    return { updatedAt: null, error: error.message };
  }
  return { updatedAt: nowIso, error: null };
}

export function subscribeFamilyState(
  client: SupabaseClient,
  familyId: string,
  onRemoteRow: (row: RemoteFamilyRow) => void
): RealtimeChannel {
  return client
    .channel(`cuantopia-sync-${familyId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: `family_id=eq.${familyId}`,
      },
      (payload) => {
        const nextRow = payload.new as RemoteFamilyRow | undefined;
        if (nextRow && nextRow.state) {
          onRemoteRow(nextRow);
        }
      }
    )
    .subscribe();
}
