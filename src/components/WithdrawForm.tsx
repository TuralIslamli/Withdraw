'use client';

import { useWithdrawStore } from '@/store/useWithdrawStore';
import styles from './WithdrawForm.module.css';

export function WithdrawForm() {
  const {
    amount,
    destination,
    confirmed,
    status,
    error,
    setAmount,
    setDestination,
    setConfirmed,
    submit,
  } = useWithdrawStore();

  const isLoading = status === 'loading';
  const isValidAmount = amount !== '' && parseFloat(amount) > 0;
  const isValidDestination = destination.trim() !== '';
  const isFormValid =
    isValidAmount && isValidDestination && confirmed && !isLoading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
      submit();
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Withdraw Funds</h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        {error && (
          <div className={styles.errorBanner} role="alert">
            {error}
          </div>
        )}

        <div className={styles.formGroup}>
          <label htmlFor="amount" className={styles.label}>
            Amount (USDT)
          </label>
          <div className={styles.inputWrapper}>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isLoading}
              className={`${styles.input} ${amount && !isValidAmount ? styles.invalid : ''}`}
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="destination" className={styles.label}>
            Destination Address
          </label>
          <input
            id="destination"
            type="text"
            placeholder="0x..."
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            disabled={isLoading}
            className={`${styles.input} ${destination && !isValidDestination ? styles.invalid : ''}`}
          />
        </div>

        <div className={styles.checkboxGroup}>
          <input
            id="confirm"
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            disabled={isLoading}
            className={styles.checkbox}
          />
          <label htmlFor="confirm" className={styles.checkboxLabel}>
            I confirm that the destination address is correct on the USDT
            network.
          </label>
        </div>

        <button
          type="submit"
          disabled={!isFormValid}
          className={styles.submitBtn}
        >
          {isLoading ? (
            <span className={styles.loader}>Processing...</span>
          ) : (
            'Withdraw'
          )}
        </button>
      </form>
    </div>
  );
}
