import type { MappingRow, TableRef } from '../../types';

export type PreviewProps = {
  connectionString: string;
  mapping: MappingRow[];
  selected: TableRef | null;
};
