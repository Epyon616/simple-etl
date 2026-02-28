import { z } from 'zod';

const stringValidation = z.string().min(1);

export const zodRequestObject = z.object({
  connectionString: stringValidation,
});
export const TestBody = zodRequestObject;
export const TablesBody = zodRequestObject;
export const ColumnsBody = z.object({
  connectionString: stringValidation,
  schema: stringValidation,
  table: stringValidation,
});

export const PreviewBody = z.object({
  connectionString: stringValidation,
  schema: stringValidation,
  table: stringValidation,
  limit: z.number().int().min(1).max(100).default(10),
  mapping: z.array(
    z.object({
      sourceColumn: stringValidation,
      targetPath: stringValidation,
    }),
  ),
});
