import { useState } from 'react';
import { testConnection } from '../../apiClient';
import type { ConnectionTestFormProps } from './ConnectionTestForm.types';
import ResponseSection from '../ResponseSection';

const ConnectionTestForm = ({
  connectionString,
  setConnectionString,
  testStatus,
  setTestStatus,
}: ConnectionTestFormProps) => {
  const [message, setMessage] = useState<string>('');
  const buttonIsDisabled = testStatus === 'testing' || !connectionString.trim();
  const buttonLabel = testStatus === 'testing' ? 'Testing...' : 'Test connection';

  const onTest = async () => {
    setTestStatus('testing');
    setMessage('');
    try {
      const result = await testConnection(connectionString);
      setTestStatus('ok');
      setMessage(result.serverVersion ?? 'Connected');
    } catch (err: unknown) {
      setTestStatus('error');
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  return (
    <>
      <h2>1. Connect to Postgres</h2>
      <p>Paste your connection string below and test the connection.</p>
      <input
        type="text"
        value={connectionString}
        onChange={(event) => setConnectionString(event.target.value)}
        placeholder="postgress://user:pass@host:port/db"
      />
      <button type="submit" onClick={onTest} disabled={buttonIsDisabled}>
        {buttonLabel}
      </button>
      <ResponseSection status={testStatus} successMessage={message} errorMessage={message} />
    </>
  );
};
export default ConnectionTestForm;
