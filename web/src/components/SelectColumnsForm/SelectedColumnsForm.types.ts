import type { TableRef } from '../../apiClient';
import type { MappingRow } from '../../types';

export type SelectedColumnsFormProps = {
  connectionString: string;
  selected: TableRef | null;
  mapping: MappingRow[];
  setMapping: (mapping: MappingRow[] | ((prev: MappingRow[]) => MappingRow[])) => void;
};
