import { useState } from 'react';
import type { Status, TableRef } from '../../types';
import type { SelectTableFormProps } from './SelectTableForm.types';
import ResponseSection from '../ResponseSection';
import { listTables } from '../../apiClient';

const SelectTableForm = ({
  connectionString,
  testStatus,
  selectedTable,
  setSelectedTable,
  selected,
}: SelectTableFormProps) => {
  const [tablesStatus, setTablesStatus] = useState<Status>('idle');
  const [tables, setTables] = useState<TableRef[]>([]);
  const [tablesError, setTablesError] = useState<string>('');

  const isButtonDisabled = testStatus !== 'ok' || tablesStatus === 'loading';
  const buttonLabel = tablesStatus === 'loading' ? 'Loading...' : 'Load tables';

  const onLoadTables = async () => {
    setTablesStatus('loading');
    setTablesError('');

    try {
      const result = await listTables(connectionString);
      setTables(result.tables);
      setTablesStatus('ok');
    } catch (err: unknown) {
      setTablesStatus('error');
      setTablesError(err instanceof Error ? err.message : 'Failed to fetch tables');
    }
  };

  return (
    <>
      <h2>2. Select table</h2>
      <p>Load Tables from your database and choose one to sync.</p>
      <button type="submit" onClick={onLoadTables} disabled={isButtonDisabled}>
        {buttonLabel}
      </button>
      <ResponseSection
        status={tablesStatus}
        successMessage={`${tables.length} tables`}
        errorMessage={tablesError}
      />
      {tablesStatus === 'ok' && (
        <>
          <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)}>
            <option value="">Select a table...</option>
            {tables.map((table) => {
              const value = `${table.schema}.${table.name}`;
              return (
                <option key={value} value={value}>
                  {value}
                </option>
              );
            })}
          </select>
          {selected && (
            <p className="response-message">
              Selected:{' '}
              <strong>
                {selected?.schema}.{selected?.name}
              </strong>
            </p>
          )}
        </>
      )}
    </>
  );
};

export default SelectTableForm;
