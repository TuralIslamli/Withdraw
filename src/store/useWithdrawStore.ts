import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { RequestStatus, Withdrawal } from '@/types/withdrawal';
import { withdrawalApi } from '@/services/withdrawalApi';

interface WithdrawState {
  // Form fields
  amount: string;
  destination: string;
  confirmed: boolean;

  // Request metadata
  status: RequestStatus;
  error: string | null;
  withdrawal: Withdrawal | null;
  idempotencyKey: string;

  // Actions
  setAmount: (amount: string) => void;
  setDestination: (destination: string) => void;
  setConfirmed: (confirmed: boolean) => void;
  submit: () => Promise<void>;
  reset: () => void;
  regenerateKey: () => void;
}

export const useWithdrawStore = create<WithdrawState>()(
  persist(
    (set, get) => ({
      amount: '',
      destination: '',
      confirmed: false,
      status: 'idle',
      error: null,
      withdrawal: null,
      idempotencyKey: typeof window !== 'undefined' ? crypto.randomUUID() : '',

      setAmount: (amount) => set({ amount }),
      setDestination: (destination) => set({ destination }),
      setConfirmed: (confirmed) => set({ confirmed }),

      regenerateKey: () => set({ idempotencyKey: crypto.randomUUID() }),

      reset: () =>
        set({
          amount: '',
          destination: '',
          confirmed: false,
          status: 'idle',
          error: null,
          withdrawal: null,
          idempotencyKey: crypto.randomUUID(),
        }),

      submit: async () => {
        const { amount, destination, confirmed, status, idempotencyKey } =
          get();

        // Protection against double submit at the store level
        if (status === 'loading') return;

        // Additional validation just in case
        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0 || !destination || !confirmed)
          return;

        set({ status: 'loading', error: null });

        try {
          const withdrawal = await withdrawalApi.createWithdrawal(
            { amount: numAmount, destination },
            idempotencyKey,
          );

          set({
            status: 'success',
            withdrawal,
          });
        } catch (error) {
          set({
            status: 'error',
            error:
              error instanceof Error
                ? error.message
                : 'Произошла неизвестная ошибка',
          });
        }
      },
    }),
    {
      name: 'withdraw-storage', // key in sessionStorage
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        amount: state.amount,
        destination: state.destination,
        confirmed: state.confirmed,
        status: state.status,
        withdrawal: state.withdrawal,
        idempotencyKey: state.idempotencyKey,
      }),
    },
  ),
);
