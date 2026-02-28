import { Response } from 'express-serve-static-core';

export const successResponse = (
  res: Response<unknown, Record<string, unknown>, number>,
  response: unknown,
) => res.json(response);

export const badRequestBodyResponse = (
  res: Response<unknown, Record<string, unknown>, number>,
  errorMessage: string,
) => res.status(400).json({ ok: false, error: errorMessage });
