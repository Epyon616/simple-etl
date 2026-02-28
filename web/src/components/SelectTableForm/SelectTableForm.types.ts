import type { Status } from '../../types';
import type { TableRef } from '../../apiClient';

export type SelectTableFormProps = {
  connectionString: string;
  testStatus: Status;
  selectedTable: string;
  setSelectedTable: (value: string) => void;
  selected: TableRef | null;
};
