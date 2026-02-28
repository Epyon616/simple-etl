import { useMemo, useState } from 'react';

import './App.css';
import { ConnectionTestForm, Preview, SelectColumnsForm, SelectTableForm } from './components';
import type { MappingRow, Status } from './types';

function App() {
  const [connectionString, setConnectionString] = useState('');
  const [testStatus, setTestStatus] = useState<Status>('idle');
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [mapping, setMapping] = useState<MappingRow[]>([]);

  const selected = useMemo(() => {
    if (!selectedTable) return null;
    const [schema, name] = selectedTable.split('.');
    if (!schema || !name) return null;
    return { schema, name };
  }, [selectedTable]);

  return (
    <div className="container">
      <h1>Setup</h1>
      <ConnectionTestForm
        connectionString={connectionString}
        setConnectionString={setConnectionString}
        testStatus={testStatus}
        setTestStatus={setTestStatus}
      />
      <hr />
      {testStatus === 'ok' && (
        <>
          <SelectTableForm
            connectionString={connectionString}
            testStatus={testStatus}
            selectedTable={selectedTable}
            setSelectedTable={setSelectedTable}
            selected={selected}
          />
          <hr />
        </>
      )}
      {selectedTable !== '' && (
        <>
          <SelectColumnsForm
            connectionString={connectionString}
            selected={selected}
            setMapping={setMapping}
            mapping={mapping}
          />
          <hr />
        </>
      )}
      {mapping.length > 0 && (
        <Preview connectionString={connectionString} mapping={mapping} selected={selected} />
      )}
    </div>
  );
}

export default App;
