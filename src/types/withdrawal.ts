export interface WithdrawalRequest {
  amount: number;
  destination: string;
}

export type WithdrawalStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

export interface Withdrawal {
  id: string;
  amount: number;
  destination: string;
  status: WithdrawalStatus;
  created_at: string;
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';
