export const isSafePath = (path: string) => /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/.test(path);

export const setByPath = (obj: Record<string, unknown>, path: string, value: unknown): void => {
  const parts = path
    .split('.')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return;

  let current = obj;

  for (let i = 0; i < parts.length; i++) {
    const key = parts[i]!;
    const isLast = i === parts.length - 1;

    if (isLast) {
      current[key] = value;
      return;
    }

    const next = current[key];
    if (next == null || typeof next !== 'object' || Array.isArray(next)) current[key] = {};
    current = current[key];
  }
};
