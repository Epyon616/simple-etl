export type Status = 'idle' | 'loading' | 'testing' | 'ok' | 'error';
export type MappingRow = { id: string; sourceColumn: string; targetPath: string };
export type TableRef = { schema: string; name: string };
export type ColumnRef = { name: string; dataType: string; isNullable: string };
export type MappingItem = { sourceColumn: string; targetPath: string };
