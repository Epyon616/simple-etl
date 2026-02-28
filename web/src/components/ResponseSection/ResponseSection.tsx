import type { ResponseSectionProps } from './ResponseSection.types';

const ResponseSection = ({ status, successMessage, errorMessage }: ResponseSectionProps) => (
  <div className="response-message">
    {status === 'ok' && <span>✅ {successMessage}</span>}
    {status === 'error' && <span>❌ {errorMessage}</span>}
  </div>
);

export default ResponseSection;
