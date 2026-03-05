import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WithdrawForm } from '@/components/WithdrawForm';
import { WithdrawalStatus } from '@/components/WithdrawalStatus';
import { useWithdrawStore } from '@/store/useWithdrawStore';

// We mock the API layer to avoid real network requests in tests
jest.mock('@/services/withdrawalApi', () => ({
  withdrawalApi: {
    createWithdrawal: jest.fn(),
  },
}));

import { withdrawalApi } from '@/services/withdrawalApi';

// Component that renders the whole page logic to test interactions
const TestPage = () => {
  const { status } = useWithdrawStore();
  return status === 'success' ? <WithdrawalStatus /> : <WithdrawForm />;
};

describe('Withdraw Page Integration Tests', () => {
  beforeEach(() => {
    // Reset Zustand store state before each test
    useWithdrawStore.getState().reset();
    jest.clearAllMocks();
  });

  it('Happy-path: successfully submits valid form and shows status', async () => {
    // Setup mock return value
    const mockWithdrawal = {
      id: 'test-uuid-1234',
      amount: 150.5,
      destination: '0x1234567890abcdef',
      status: 'pending' as const,
      created_at: new Date().toISOString(),
    };

    (withdrawalApi.createWithdrawal as jest.Mock).mockResolvedValueOnce(
      mockWithdrawal,
    );

    render(<TestPage />);

    // Check form elements are present
    expect(screen.queryByText('Withdraw Funds')).not.toBeNull();

    const amountInput = screen.getByLabelText('Amount (USDT)');
    const destInput = screen.getByLabelText('Destination Address');
    const confirmCheckbox = screen.getByLabelText(
      /I confirm that the destination address is correct/i,
    );
    const submitBtn = screen.getByRole('button', { name: /Withdraw/i });

    // Button should be disabled initially
    expect(submitBtn).toBeDisabled();

    // Fill valid data
    fireEvent.change(amountInput, { target: { value: '150.5' } });
    fireEvent.change(destInput, { target: { value: '0x1234567890abcdef' } });
    fireEvent.click(confirmCheckbox);

    // Button should be enabled now
    expect(submitBtn).not.toBeDisabled();

    // Submit form
    fireEvent.click(submitBtn);

    // Button should show loading state and be disabled
    expect(screen.queryByText(/Processing/i)).not.toBeNull();
    expect(screen.getByRole('button')).toBeDisabled();

    // Verification - success screen should render eventually
    await waitFor(() => {
      expect(screen.queryByText('Withdrawal Initiated')).not.toBeNull();
    });

    // Verify correct data is displayed
    expect(screen.queryByText('150.5')).not.toBeNull();
    expect(screen.queryByTitle('0x1234567890abcdef')).not.toBeNull();
  });

  it('API Error: displays error message when API fails', async () => {
    // Setup mock to reject
    const errorMessage = 'Network connection failed';
    (withdrawalApi.createWithdrawal as jest.Mock).mockRejectedValueOnce(
      new Error(errorMessage),
    );

    render(<TestPage />);

    // Fill valid data
    fireEvent.change(screen.getByLabelText('Amount (USDT)'), {
      target: { value: '10' },
    });
    fireEvent.change(screen.getByLabelText('Destination Address'), {
      target: { value: '0xAddress' },
    });
    fireEvent.click(
      screen.getByLabelText(
        /I confirm that the destination address is correct/i,
      ),
    );

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /Withdraw/i }));

    // Wait for error to display
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(errorMessage);
    });

    // Should still be on the form page
    expect(screen.queryByText('Withdraw Funds')).not.toBeNull();
  });

  it('Double Submit protection: button is disabled while loading and API called once', async () => {
    // Setup mock to delay resolution so we can try to double click
    let resolveApi: any;
    const promise = new Promise((res) => {
      resolveApi = res;
    });

    (withdrawalApi.createWithdrawal as jest.Mock).mockImplementation(
      () => promise,
    );

    render(<TestPage />);

    // Fill valid data
    fireEvent.change(screen.getByLabelText('Amount (USDT)'), {
      target: { value: '50' },
    });
    fireEvent.change(screen.getByLabelText('Destination Address'), {
      target: { value: '0xDouble' },
    });
    fireEvent.click(
      screen.getByLabelText(
        /I confirm that the destination address is correct/i,
      ),
    );

    const submitBtn = screen.getByRole('button', { name: /Withdraw/i });

    // First submit
    fireEvent.click(submitBtn);

    // Now button should be disabled because we're in 'loading' state
    expect(submitBtn).toBeDisabled();

    // Try clicking again
    fireEvent.click(submitBtn);

    // Verify API is only called once
    expect(withdrawalApi.createWithdrawal).toHaveBeenCalledTimes(1);

    // Cleanup promise to let test finish cleanly
    resolveApi({
      id: 'done',
      amount: 50,
      destination: '0xDouble',
      status: 'pending',
      created_at: '',
    });
  });
});
