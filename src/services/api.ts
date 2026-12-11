import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_EVENT_CONFIG } from '@/data/defaultEventData';
import {
  ContactSubmission,
  EventConfig,
  RegistrationRecord,
} from '@/types/hackathon';

const LOCAL_CONFIG_KEY = 'incursion_local_config_v1';
const LOCAL_REGS_KEY = 'incursion_local_registrations_v1';
const LOCAL_CONTACTS_KEY = 'incursion_local_contacts_v1';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let supabaseClient: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchEventConfig(): Promise<EventConfig> {
  if (supabaseClient) {
    try {
      const { data } = await supabaseClient
        .from('incursion_config')
        .select('payload')
        .eq('id', 'primary')
        .maybeSingle();
      if (data?.payload) {
        return data.payload as EventConfig;
      }
    } catch {
      // fallback below
    }
  }

  try {
    const res = await fetch('/api/config');
    if (res.ok) {
      const json = await res.json();
      if (json?.config) return json.config as EventConfig;
    }
  } catch {
    // static fallback
  }

  return readLocal<EventConfig>(LOCAL_CONFIG_KEY, DEFAULT_EVENT_CONFIG);
}

export async function saveEventConfig(
  config: EventConfig,
  passcode: string
): Promise<{ ok: boolean; error?: string }> {
  if (supabaseClient) {
    try {
      const { error } = await supabaseClient
        .from('incursion_config')
        .upsert({ id: 'primary', payload: config });
      if (!error) {
        writeLocal(LOCAL_CONFIG_KEY, config);
        return { ok: true };
      }
    } catch {
      // try local API
    }
  }

  try {
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ config }),
    });
    const json = await res.json();
    if (!res.ok) {
      return { ok: false, error: json.error || 'Failed to save configuration.' };
    }
    writeLocal(LOCAL_CONFIG_KEY, config);
    return { ok: true };
  } catch {
    if (import.meta.env.PROD) return { ok: false, error: 'Configuration service unavailable. Changes were not published.' };
    writeLocal(LOCAL_CONFIG_KEY, config);
    return { ok: true };
  }
}

export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return false;
    return (await res.json())?.ok === true;
  } catch {
    return import.meta.env.DEV && passcode === 'DOOMSDAY-ADMIN';
  }
}

export async function submitRegistration(
  payload: Omit<RegistrationRecord, 'id' | 'confirmationCode' | 'createdAt' | 'status'>
): Promise<{ ok: boolean; registration?: RegistrationRecord; error?: string }> {
  const code = `INC-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;

  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('incursion_registrations')
        .insert({
          confirmation_code: code,
          registration_type: payload.registrationType,
          team_name: payload.teamName || `${payload.leadName}'s Unit`,
          track_id: payload.trackId,
          lead_name: payload.leadName,
          lead_email: payload.leadEmail,
          lead_phone: payload.leadPhone,
          institution: payload.institution,
          experience_level: payload.experienceLevel,
          city_or_timezone: payload.cityOrTimezone,
          github_or_portfolio: payload.githubOrPortfolio,
          project_concept: payload.projectConcept,
          looking_for_teammates: payload.lookingForTeammates,
          members: payload.members,
          status: 'Confirmed',
        })
        .select()
        .single();
      if (!error && data) {
        return {
          ok: true,
          registration: {
            ...payload,
            id: data.id,
            confirmationCode: data.confirmation_code,
            createdAt: data.created_at,
            status: 'Confirmed',
          },
        };
      }
    } catch {
      // fall through to Express API
    }
  }

  try {
    const res = await fetch('/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      return { ok: false, error: json.error || 'Registration failed.' };
    }
    if (!json?.registration?.confirmationCode) return {ok:false,error:'Registration service did not return a confirmation.'};
    return { ok: true, registration: json.registration as RegistrationRecord };
  } catch {
    if (import.meta.env.PROD) return { ok: false, error: 'Registration service unavailable. Your registration was not confirmed. Please retry or contact the organizers.' };
    const record: RegistrationRecord = {
      ...payload,
      id: crypto.randomUUID(),
      confirmationCode: code,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };
    const existing = readLocal<RegistrationRecord[]>(LOCAL_REGS_KEY, []);
    writeLocal(LOCAL_REGS_KEY, [record, ...existing]);
    return { ok: true, registration: record };
  }
}

export async function fetchRegistrations(
  passcode: string
): Promise<RegistrationRecord[]> {
  try {
    const res = await fetch('/api/registrations', {
      headers: { 'x-admin-passcode': passcode },
    });
    if (res.ok) {
      const json = await res.json();
      return (json.registrations || []) as RegistrationRecord[];
    }
  } catch {
    // static fallback
  }
  return readLocal<RegistrationRecord[]>(LOCAL_REGS_KEY, []);
}

export async function updateRegistrationStatus(
  id: string,
  status: RegistrationRecord['status'],
  passcode: string
): Promise<boolean> {
  try {
    const res = await fetch(`/api/registrations/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) return (await res.json())?.ok === true;
  } catch {
    if (import.meta.env.PROD) return false;
    const list = readLocal<RegistrationRecord[]>(LOCAL_REGS_KEY, []);
    const updated = list.map((item) => (item.id === id ? { ...item, status } : item));
    writeLocal(LOCAL_REGS_KEY, updated);
    return true;
  }
  return false;
}

export async function deleteRegistration(id: string, passcode: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/registrations/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-passcode': passcode },
    });
    if (res.ok) return true;
  } catch {
    const list = readLocal<RegistrationRecord[]>(LOCAL_REGS_KEY, []);
    writeLocal(
      LOCAL_REGS_KEY,
      list.filter((item) => item.id !== id)
    );
    return true;
  }
  return false;
}

export async function submitContact(
  payload: Omit<ContactSubmission, 'id' | 'createdAt'>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || json?.ok !== true) return { ok: false, error: json.error || 'Submission failed.' };
    return { ok: true };
  } catch {
    if (import.meta.env.PROD) return { ok: false, error: 'Message could not be delivered. Please email the organizers directly.' };
    const existing = readLocal<ContactSubmission[]>(LOCAL_CONTACTS_KEY, []);
    writeLocal(LOCAL_CONTACTS_KEY, [
      { ...payload, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
      ...existing,
    ]);
    return { ok: true };
  }
}

export async function fetchContacts(passcode: string): Promise<ContactSubmission[]> {
  try {
    const res = await fetch('/api/contacts', {
      headers: { 'x-admin-passcode': passcode },
    });
    if (res.ok) {
      const json = await res.json();
      return (json.contacts || []) as ContactSubmission[];
    }
  } catch {
    // static fallback
  }
  return readLocal<ContactSubmission[]>(LOCAL_CONTACTS_KEY, []);
}
