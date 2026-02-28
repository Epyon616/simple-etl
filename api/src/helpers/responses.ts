import { Response } from "express-serve-static-core";

export const successResponse = (res: Response<any, Record<string, any>, number>, response: any) => res.json(response);
// any other error responses can also be defined here
export const badRequestBodyResponse = (res: Response<any, Record<string, any>, number>, errorMessage: string, badPaths?: string[]) => res.status(400).json({ ok: false, error: errorMessage });