import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SelectTableForm from './SelectTableForm';
import * as apiClient from '../../apiClient';

vi.mock('../../apiClient');

describe('SelectTableForm', () => {
  const mockSetSelectedTable = vi.fn();

  it('should render form elements', () => {
    render(
      <SelectTableForm
        connectionString="postgresql://localhost:5432/db"
        testStatus="ok"
        selectedTable=""
        setSelectedTable={mockSetSelectedTable}
        selected={null}
      />,
    );

    expect(screen.getByText(/2\. Select table/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /load tables/i })).toBeInTheDocument();
  });

  it('should disable button when test status is not ok', () => {
    render(
      <SelectTableForm
        connectionString="postgresql://localhost:5432/db"
        testStatus="idle"
        selectedTable=""
        setSelectedTable={mockSetSelectedTable}
        selected={null}
      />,
    );

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should load and display tables', async () => {
    vi.mocked(apiClient.listTables).mockResolvedValueOnce({
      ok: true,
      tables: [
        { schema: 'public', name: 'users' },
        { schema: 'public', name: 'orders' },
      ],
    });

    render(
      <SelectTableForm
        connectionString="postgresql://localhost:5432/db"
        testStatus="ok"
        selectedTable=""
        setSelectedTable={mockSetSelectedTable}
        selected={null}
      />,
    );

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText(/2 tables/i)).toBeInTheDocument();
    });
  });

  it('should show error message on failed load', async () => {
    vi.mocked(apiClient.listTables).mockRejectedValueOnce(new Error('Failed to fetch tables'));

    render(
      <SelectTableForm
        connectionString="postgresql://localhost:5432/db"
        testStatus="ok"
        selectedTable=""
        setSelectedTable={mockSetSelectedTable}
        selected={null}
      />,
    );

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.getByText(/failed to fetch tables/i)).toBeInTheDocument();
    });
  });
});
