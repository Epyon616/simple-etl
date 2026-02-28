import type { Status } from '../../types';

export type ConnectionTestFormProps = {
  connectionString: string;
  setConnectionString: (value: string) => void;
  testStatus: Status;
  setTestStatus: (status: Status) => void;
};
