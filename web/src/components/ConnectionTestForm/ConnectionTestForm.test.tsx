import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConnectionTestForm from './ConnectionTestForm';
import * as apiClient from '../../apiClient';

vi.mock('../../apiClient');

describe('ConnectionTestForm', () => {
  const mockSetConnectionString = vi.fn();
  const mockSetTestStatus = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render form elements', () => {
    render(
      <ConnectionTestForm
        connectionString=""
        setConnectionString={mockSetConnectionString}
        testStatus="idle"
        setTestStatus={mockSetTestStatus}
      />,
    );

    expect(screen.getByPlaceholderText(/postgress:\/\//i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /test connection/i })).toBeInTheDocument();
  });

  it('should disable button when connection string is empty', () => {
    render(
      <ConnectionTestForm
        connectionString=""
        setConnectionString={mockSetConnectionString}
        testStatus="idle"
        setTestStatus={mockSetTestStatus}
      />,
    );

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should enable button when connection string is provided', () => {
    render(
      <ConnectionTestForm
        connectionString="postgresql://localhost:5432/db"
        setConnectionString={mockSetConnectionString}
        testStatus="idle"
        setTestStatus={mockSetTestStatus}
      />,
    );

    expect(screen.getByRole('button')).not.toBeDisabled();
  });

  it('should show success message on successful connection', async () => {
    const user = userEvent.setup();

    vi.mocked(apiClient.testConnection).mockResolvedValueOnce({
      ok: true,
      serverVersion: 'PostgreSQL 14.0',
    });

    const { rerender } = render(
      <ConnectionTestForm
        connectionString="postgresql://localhost:5432/db"
        setConnectionString={mockSetConnectionString}
        testStatus="idle"
        setTestStatus={mockSetTestStatus}
      />,
    );

    await user.click(screen.getByRole('button'));

    // Simulate the parent component updating the status
    rerender(
      <ConnectionTestForm
        connectionString="postgresql://localhost:5432/db"
        setConnectionString={mockSetConnectionString}
        testStatus="ok"
        setTestStatus={mockSetTestStatus}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/PostgreSQL 14\.0/)).toBeInTheDocument();
    });
  });

  it('should show error message on failed connection', async () => {
    const user = userEvent.setup();

    vi.mocked(apiClient.testConnection).mockRejectedValueOnce(new Error('Connection failed'));

    const { rerender } = render(
      <ConnectionTestForm
        connectionString="invalid"
        setConnectionString={mockSetConnectionString}
        testStatus="idle"
        setTestStatus={mockSetTestStatus}
      />,
    );

    await user.click(screen.getByRole('button'));

    // Simulate the parent component updating the status
    rerender(
      <ConnectionTestForm
        connectionString="invalid"
        setConnectionString={mockSetConnectionString}
        testStatus="error"
        setTestStatus={mockSetTestStatus}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Connection failed/)).toBeInTheDocument();
    });
  });
});
