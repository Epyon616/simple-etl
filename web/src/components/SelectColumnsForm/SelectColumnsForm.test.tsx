import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import SelectColumnsForm from './SelectColumnsForm';
import * as apiClient from '../../apiClient';

vi.mock('../../apiClient');

describe('SelectColumnsForm', () => {
  const mockSetMapping = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render form elements', () => {
    render(
      <SelectColumnsForm
        connectionString="postgresql://localhost:5432/db"
        selected={null}
        mapping={[]}
        setMapping={mockSetMapping}
      />,
    );

    expect(screen.getByText(/3\. Map Fields/i)).toBeInTheDocument();
  });

  it('should load columns when selected table changes', async () => {
    vi.mocked(apiClient.listColumns).mockResolvedValueOnce({
      ok: true,
      columns: [
        { name: 'id', dataType: 'integer', isNullable: 'NO' },
        { name: 'email', dataType: 'varchar', isNullable: 'YES' },
      ],
    });

    render(
      <SelectColumnsForm
        connectionString="postgresql://localhost:5432/db"
        selected={{ schema: 'public', name: 'users' }}
        mapping={[]}
        setMapping={mockSetMapping}
      />,
    );

    await waitFor(() => {
      expect(apiClient.listColumns).toHaveBeenCalledWith(
        'postgresql://localhost:5432/db',
        'public',
        'users',
      );
    });
  });

  it('should not load columns when selected is null', () => {
    render(
      <SelectColumnsForm
        connectionString="postgresql://localhost:5432/db"
        selected={null}
        mapping={[]}
        setMapping={mockSetMapping}
      />,
    );

    expect(apiClient.listColumns).not.toHaveBeenCalled();
  });
});
