import express from "express";
import cors from "cors";
import { z } from "zod";
import { Client } from "pg";

const app = express();
app.use(cors());
app.use(express.json());

const TestBody = z.object({
  connectionString: z.string().min(1),
});

app.post("/api/source/test", async (req, res) => {
  const parsed = TestBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: "Invalid request body" });
  }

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

app.listen(3000, () => {
  console.log("API listening on http://localhost:3000");
});