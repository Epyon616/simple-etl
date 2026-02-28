import type { TableRef, ColumnRef, MappingItem } from './types';

const API_BASE_URL = 'http://localhost:3000';

export const testConnection = async (connectionString: string) => {
  const response = await fetch(`${API_BASE_URL}/api/source/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connectionString }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error ?? 'Connection test failed');

  return data as { ok: true; serverVersion: string | null };
};

export const listTables = async (connectionString: string) => {
  const response = await fetch(`${API_BASE_URL}/api/source/tables`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connectionString }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error ?? 'Failed to fetch tables');
  return data as { ok: true; tables: TableRef[] };
};

export const listColumns = async (connectionString: string, schema: string, table: string) => {
  const response = await fetch(`${API_BASE_URL}/api/source/columns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connectionString, schema, table }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error ?? 'Failed to fetch columns');
  return data as { ok: true; columns: ColumnRef[] };
};

export const preview = async (
  connectionString: string,
  schema: string,
  table: string,
  limit: number,
  mapping: MappingItem[],
) => {
  const response = await fetch(`${API_BASE_URL}/api/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ connectionString, schema, table, limit, mapping }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error ?? 'Preview failed');
  return data as { ok: true; rows: number; payloads: unknown[]; warnings: string[] };
};
