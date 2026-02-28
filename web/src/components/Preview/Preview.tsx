import { useState } from 'react';
import { preview } from '../../apiClient';
import type { Status } from '../../types';
import type { PreviewProps } from './Preview.types';
import ResponseSection from '../ResponseSection';

const Preview = ({ connectionString, mapping, selected }: PreviewProps) => {
  const [limit, setLimit] = useState<number>(5);
  const [previewStatus, setPreviewStatus] = useState<Status>('idle');
  const [previewError, setPreviewError] = useState<string>('');
  const [previewWarnings, setPreviewWarnings] = useState<string[]>([]);
  const [payloads, setPayloads] = useState<unknown[]>([]);
  const [copied, setCopied] = useState(false);

  const onGeneratePreview = async () => {
    if (!selected) return;

    // only send valid rows
    const cleanedMapping = mapping
      .map((m) => ({ sourceColumn: m.sourceColumn.trim(), targetPath: m.targetPath.trim() }))
      .filter((m) => m.sourceColumn && m.targetPath);

    setPreviewStatus('loading');
    setPreviewError('');
    setPreviewWarnings([]);
    setPayloads([]);

    try {
      const result = await preview(
        connectionString,
        selected.schema,
        selected.name,
        limit,
        cleanedMapping,
      );
      setPreviewStatus('ok');
      setPayloads(result.payloads);
      setPreviewWarnings(result.warnings ?? []);
    } catch (e: unknown) {
      setPreviewStatus('error');
      setPreviewError(e instanceof Error ? e.message : 'Preview failed');
    }
  };

  const onCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(payloads, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <>
      <h2>4. Preview output</h2>
      <p>preview the JSON payload</p>
      <div>
        <label>
          <span>Rows:</span>
          <input
            type="number"
            min={1}
            max={100}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </label>
        <button onClick={onGeneratePreview} disabled={previewStatus === 'loading'}>
          {previewStatus === 'loading' ? 'Generating...' : 'Generate preview'}
        </button>
        <ResponseSection
          status={previewStatus}
          successMessage={`${payloads.length} payloads`}
          errorMessage={previewError}
        />
      </div>
      {previewWarnings.length > 0 && (
        <div>
          <strong>Warnings</strong>
          <ul>
            {previewWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
      {previewStatus === 'ok' && (
        <div>
          <h3>Payloads</h3>
          <div className="copy-button">
            <button onClick={onCopyJson} disabled={!payloads.length}>
              {copied ? 'Copied!' : 'Copy JSON'}
            </button>
          </div>
          <pre>{JSON.stringify(payloads, null, 2)}</pre>
        </div>
      )}
    </>
  );
};

export default Preview;
