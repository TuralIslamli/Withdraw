'use client';

import { WithdrawForm } from '@/components/WithdrawForm';
import { WithdrawalStatus } from '@/components/WithdrawalStatus';
import { useWithdrawStore } from '@/store/useWithdrawStore';

export default function Home() {
  const { status } = useWithdrawStore();

  return (
    <main
      style={{
        padding: '2rem 1rem',
        maxWidth: '560px',
        margin: '0 auto',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: '100%' }}>
        {status === 'success' ? <WithdrawalStatus /> : <WithdrawForm />}
      </div>
    </main>
  );
}
