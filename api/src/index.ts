import express from "express";
import cors from "cors";
import { z } from "zod";
import { Client } from "pg";
import { Response } from "express-serve-static-core";
import { connectionTestQuery, tableColumnsQuery, tablesQuery } from "./queries";

const app = express();
app.use(cors());
app.use(express.json());

const zodRequestObject = z.object({
  connectionString: z.string().min(1),
})

const TestBody = zodRequestObject;
const TablesBody = zodRequestObject;
const ColumnsBody = z.object({
  connectionString: z.string().min(1),
  schema: z.string().min(1),
  table: z.string().min(1),
});

const badRequestBodyResponse = (res: Response<any, Record<string, any>, number>, errorMessage: string) => res.status(400).json({ ok: false, error: errorMessage });


// Connection test
app.post("/api/source/test", async (req, res) => {
  const parsed = TestBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, "Invalid request body");

  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(connectionTestQuery);
    return res.json({ ok: true, serverVersion: result.rows[0]?.version ?? null });
  } catch (err: any) {
    return badRequestBodyResponse(res, "Connection failed");
  } finally {
    await client.end().catch(() => {});
  }
});


// List tables
app.post("/api/source/tables", async (req, res) => {
  const parsed = TablesBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, "Invalid request body");
  
  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(tablesQuery);

    return res.json({ok: true, tables: result.rows });
  } catch (err: any) {
    return badRequestBodyResponse(res, err?.message ?? "Failed to list tables");
  } finally {
    await client.end().catch(() => {});
  }
});

// List Columns for a chosen table

app.post("/api/source/columns", async (req, res) => {
  const parsed = ColumnsBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, "Invalid request body");

  const { connectionString, schema, table } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(tableColumnsQuery, [schema, table]);
    return res.json({ok: true, columns: result.rows });
  } catch (err: any) {
    return badRequestBodyResponse(res, "Failed to list columns");
  } finally {
    await client.end().catch(() => {});
  }
});

app.listen(3000, () => {
  console.log("API listening on http://localhost:3000");
});