import express from 'express';
import cors from 'cors';
import { Client } from 'pg';
import { connectionTestQuery, tableColumnsQuery, tableExistsQuery, tablesQuery } from './queries';
import { ColumnsBody, TablesBody, TestBody, PreviewBody } from './zodSchemas';
import { badRequestBodyResponse, successResponse } from './helpers/responses';
import { isSafePath, setByPath } from './helpers/paths';

type pathMapping = {
  targetPath: string;
};

const app = express();
app.use(cors());
app.use(express.json());

// Connection test
app.post('/api/source/test', async (req, res) => {
  console.log('headers:', req.headers['content-type']);
  console.log('body:', req.body);
  const parsed = TestBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, 'Invalid request body');

  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(connectionTestQuery);
    return successResponse(res, { ok: true, serverVersion: result.rows[0]?.version ?? null });
  } catch {
    return badRequestBodyResponse(res, 'Connection failed');
  } finally {
    await client.end().catch(() => {});
  }
});

// List tables
app.post('/api/source/tables', async (req, res) => {
  const parsed = TablesBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, 'Invalid request body');

  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(tablesQuery);

    return successResponse(res, { ok: true, tables: result.rows });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to list tables';
    return badRequestBodyResponse(res, message);
  } finally {
    await client.end().catch(() => {});
  }
});

// List Columns for a chosen table
app.post('/api/source/columns', async (req, res) => {
  const parsed = ColumnsBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, 'Invalid request body');

  const { connectionString, schema, table } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(tableColumnsQuery, [schema, table]);
    return successResponse(res, { ok: true, columns: result.rows });
  } catch {
    return badRequestBodyResponse(res, 'Failed to list columns');
  } finally {
    await client.end().catch(() => {});
  }
});

// preview

app.post('/api/preview', async (req, res) => {
  const parsed = PreviewBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, 'Invalid request body');

  const { connectionString, schema, table, limit, mapping } = parsed.data;

  // validate target paths
  const badPaths = mapping.filter((m: pathMapping) => !isSafePath(m.targetPath));
  if (badPaths.length > 0) {
    return badRequestBodyResponse(res, 'One or more targetPath values are invalid.');
  }

  const client = new Client({ connectionString });

  try {
    await client.connect();
    // confirm table exists
    const tableCheck = await client.query(tableExistsQuery, [schema, table]);
    if (tableCheck.rowCount === 0) return badRequestBodyResponse(res, 'Unknown schema/table');

    // fetch rows
    const rowsResult = await client.query(`select * from "${schema}"."${table}" limit $1`, [limit]);
    const warnings: string[] = [];

    // transform
    const payloads = rowsResult.rows.map((row) => {
      const output: Record<string, unknown> = {};

      for (const m of mapping) {
        if (!(m.sourceColumn in row)) {
          warnings.push(`Column "${m.sourceColumn}" not found in table ${schema}.${table}`);
          continue;
        }

        setByPath(output, m.targetPath, row[m.sourceColumn]);
      }

      return output;
    });

    return successResponse(res, {
      ok: true,
      rows: rowsResult.rowCount,
      payloads,
      warnings: Array.from(new Set(warnings)),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Preview failed';
    return badRequestBodyResponse(res, message);
  } finally {
    await client.end().catch(() => {});
  }
});

app.listen(3000, () => {
  console.log('API listening on http://localhost:3000');
});
