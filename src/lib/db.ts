import { Withdrawal } from '@/types/withdrawal';

// In-memory store for mock API (cleared on server restart)
export const withdrawalsStore = new Map<string, Withdrawal>();
// idempotencyKey -> withdrawalId mapping
export const idempotencyStore = new Map<string, string>();
