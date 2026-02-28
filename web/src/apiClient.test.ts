import { describe, it, expect, beforeEach, vi } from 'vitest';
import { testConnection, listTables, listColumns, preview } from './apiClient';

global.fetch = vi.fn();

describe('apiClient', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('testConnection', () => {
    it('should return server version on success', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, serverVersion: 'PostgreSQL 14.0' }),
      });

      const result = await testConnection('postgresql://localhost:5432/db');
      expect(result.ok).toBe(true);
      expect(result.serverVersion).toBe('PostgreSQL 14.0');
    });

    it('should throw error on failure', async () => {
      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Connection failed' }),
      });

      await expect(testConnection('invalid')).rejects.toThrow('Connection failed');
    });
  });

  describe('listTables', () => {
    it('should return tables on success', async () => {
      const tables = [
        { schema: 'public', name: 'users' },
        { schema: 'public', name: 'orders' },
      ];

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, tables }),
      });

      const result = await listTables('postgresql://localhost:5432/db');
      expect(result.tables).toEqual(tables);
    });
  });

  describe('listColumns', () => {
    it('should return columns on success', async () => {
      const columns = [
        { name: 'id', dataType: 'integer', isNullable: 'NO' },
        { name: 'email', dataType: 'varchar', isNullable: 'YES' },
      ];

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, columns }),
      });

      const result = await listColumns('postgresql://localhost:5432/db', 'public', 'users');
      expect(result.columns).toEqual(columns);
    });
  });

  describe('preview', () => {
    it('should return preview data on success', async () => {
      const payloads = [{ user: { email: 'test@example.com' } }];
      const warnings = ['Warning: null value'];

      (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, rows: 1, payloads, warnings }),
      });

      const result = await preview('postgresql://localhost:5432/db', 'public', 'users', 5, [
        { sourceColumn: 'email', targetPath: 'user.email' },
      ]);

      expect(result.rows).toBe(1);
      expect(result.payloads).toEqual(payloads);
      expect(result.warnings).toEqual(warnings);
    });
  });
});
