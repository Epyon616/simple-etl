import { useEffect, useState } from 'react';
import { listColumns, type ColumnRef } from '../../apiClient';
import type { SelectedColumnsFormProps } from './SelectedColumnsForm.types';
import type { MappingRow, Status } from '../../types';

const SelectColumnsForm = ({
  connectionString,
  selected,
  setMapping,
  mapping,
}: SelectedColumnsFormProps) => {
  const [columnsStatus, setColumnsStatus] = useState<Status>('idle');
  const [columns, setColumns] = useState<ColumnRef[]>([]);
  const [columnsError, setColumnsError] = useState<string>('');

  useEffect(() => {
    if (!selected) return;

    const run = async () => {
      setColumnsStatus('loading');
      setColumns([]);
      setColumnsError('');
      setMapping([]);

      try {
        const result = await listColumns(connectionString, selected.schema, selected.name);
        setColumns(result.columns);
        setColumnsStatus('ok');
        // set some sensible default for the users table
        if (selected.name === 'users') {
          setMapping([
            { id: crypto.randomUUID(), sourceColumn: 'first_name', targetPath: 'user.name.first' },
            { id: crypto.randomUUID(), sourceColumn: 'last_name', targetPath: 'user.name.last' },
            { id: crypto.randomUUID(), sourceColumn: 'email', targetPath: 'user.email' },
            {
              id: crypto.randomUUID(),
              sourceColumn: 'date_of_birth',
              targetPath: 'user.profile.dateOfBirth',
            },
          ]);
        } else {
          setMapping([{ id: crypto.randomUUID(), sourceColumn: '', targetPath: '' }]);
        }
      } catch (err: unknown) {
        setColumnsStatus('error');
        setColumnsError(err instanceof Error ? err.message : 'Failed to fetch columns');
      }
    };

    run();
  }, [selected, connectionString, setMapping]);

  const addMappingButtonClick = () => {
    setMapping((mapping) => [
      ...mapping,
      { id: crypto.randomUUID(), sourceColumn: '', targetPath: '' },
    ]);
  };

  const addMappingSelect = (row: MappingRow, e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value;
    setMapping((mapping) => mapping.map((r) => (r.id === row.id ? { ...r, sourceColumn: v } : r)));
  };

  const handleMappingInputChange = (row: MappingRow, e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setMapping((mapping) => mapping.map((r) => (r.id === row.id ? { ...r, targetPath: v } : r)));
  };

  const handleRemoveMapping = (row: MappingRow) =>
    setMapping((m) => m.filter((r) => r.id !== row.id));

  return (
    <>
      <h2>3. Map Fields</h2>
      <p>Map source columns to JSON fields</p>
      {columnsStatus === 'error' && <p className="response-message">❌ {columnsError}</p>}
      {columnsStatus === 'ok' && (
        <>
          <button onClick={addMappingButtonClick}>+ Add mapping</button>
          <div>
            {mapping.map((row) => (
              <div className="field-mappings">
                <select value={row.sourceColumn} onChange={(e) => addMappingSelect(row, e)}>
                  <option value="">Select column...</option>
                  {columns.map((column) => (
                    <option key={column.name} value={column.name}>
                      {column.name} ({column.dataType})
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={row.targetPath}
                  onChange={(e) => handleMappingInputChange(row, e)}
                  placeholder="e.g. user.name.first"
                />

                <button onClick={() => handleRemoveMapping(row)} aria-label="Remove mapping">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
};

export default SelectColumnsForm;
