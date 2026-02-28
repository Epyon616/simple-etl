import express from "express";
import cors from "cors";
import { z } from "zod";
import { Client } from "pg";
import { Response } from "express-serve-static-core";

const app = express();
app.use(cors());
app.use(express.json());

const zodRequestObject = z.object({
  connectionString: z.string().min(1),
})

const TestBody = zodRequestObject;
const TablesBody = zodRequestObject;

const badRequestBodyResponse = (res: Response<any, Record<string, any>, number>, errorMessage: string) => res.status(400).json({ ok: false, error: errorMessage });

app.post("/api/source/test", async (req, res) => {
  const parsed = TestBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, "Invalid request body");

  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query("select version() as version");
    return res.json({ ok: true, serverVersion: result.rows[0]?.version ?? null });
  } catch (err: any) {
    return res.status(400).json({ ok: false, error: err?.message ?? "Connection failed" });
  } finally {
    await client.end().catch(() => {});
  }
});

app.post("/api/source/tables", async (req, res) => {
  const parsed = TablesBody.safeParse(req.body);
  if (!parsed.success) return badRequestBodyResponse(res, "Invalid request body");
  
  const { connectionString } = parsed.data;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(`
      select table_schema as schema, table_name as name
      from information_schema.tables
      where table_type = 'BASE TABLE'
        and table_schema not in ('pg_catalog', 'information_schema')
      order by table_schema, table_name;
    `);

    return res.json({ok: true, tables: result.rows });
  } catch (err: any) {
    return badRequestBodyResponse(res, err?.message ?? "Failed to list tables");
  } finally {
    await client.end().catch(() => {});
  }

});

app.listen(3000, () => {
  console.log("API listening on http://localhost:3000");
});