'use client';

import { useWithdrawStore } from '@/store/useWithdrawStore';
import styles from './WithdrawalStatus.module.css';

export function WithdrawalStatus() {
  const { withdrawal, reset, regenerateKey } = useWithdrawStore();

  if (!withdrawal) return null;

  const handleNewWithdrawal = () => {
    reset();
    regenerateKey();
  };

  return (
    <div className={styles.container}>
      <div className={styles.iconWrapper}>
        <svg
          className={styles.icon}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      <h2 className={styles.title}>Withdrawal Initiated</h2>

      <div className={styles.detailsBox}>
        <div className={styles.detailRow}>
          <span className={styles.label}>Status</span>
          <span className={styles.statusBadge}>{withdrawal.status}</span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.label}>Amount</span>
          <span className={styles.value}>
            <strong>{withdrawal.amount}</strong> USDT
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.label}>Destination</span>
          <span className={styles.valueAddress} title={withdrawal.destination}>
            {withdrawal.destination.length > 20
              ? `${withdrawal.destination.slice(0, 10)}...${withdrawal.destination.slice(-8)}`
              : withdrawal.destination}
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.label}>Transaction ID</span>
          <span className={styles.valueId} title={withdrawal.id}>
            {withdrawal.id.split('-')[0]}...
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.label}>Time</span>
          <span className={styles.value}>
            {new Date(withdrawal.created_at).toLocaleString()}
          </span>
        </div>
      </div>

      <button onClick={handleNewWithdrawal} className={styles.actionBtn}>
        Make Another Withdrawal
      </button>
    </div>
  );
}
