import type { OPRecord } from '../types';

export type AppSession = {
  user: {
    email: string;
  };
};

export type SyncResult = {
  inserted: OPRecord[];
  insertedCount: number;
  updatedCount: number;
  deletedCount: number;
  removedFromExcelCount: number;
  duplicateRemovedCount: number;
  preservedMarkedCount: number;
  excelCount: number;
  validUniqueCount: number;
  opsAdicionadas: string[];
  opsAtualizadas: string[];
  opsRemovidas: string[];
  opsDuplicadasRemovidas: string[];
  opsMarcadasPreservadas: string[];
};

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    credentials: 'same-origin',
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || `Erro HTTP ${response.status}.`);
  }
  return payload as T;
}

export async function getSession(): Promise<AppSession | null> {
  const result = await apiRequest<{ user: { email: string } | null }>('/api/auth-session');
  return result.user ? { user: result.user } : null;
}

export async function login(email: string, password: string): Promise<AppSession> {
  return apiRequest<AppSession>('/api/auth-login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await apiRequest<{ ok: boolean }>('/api/auth-logout', { method: 'POST', body: '{}' });
}

export async function fetchOPs(): Promise<OPRecord[]> {
  return apiRequest<OPRecord[]>('/api/ops');
}

export async function updateOPMarcadoByOP(op: string, marcado: boolean): Promise<OPRecord[]> {
  return apiRequest<OPRecord[]>('/api/ops-mark', {
    method: 'POST',
    body: JSON.stringify({ op, marcado }),
  });
}

export async function syncOPsWithExcel(ops: Partial<OPRecord>[]): Promise<SyncResult> {
  return apiRequest<SyncResult>('/api/ops-sync', {
    method: 'POST',
    body: JSON.stringify({ ops }),
  });
}
