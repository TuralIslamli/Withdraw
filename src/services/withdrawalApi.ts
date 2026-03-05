import { WithdrawalRequest, Withdrawal } from '@/types/withdrawal';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const withdrawalApi = {
  createWithdrawal: async (
    data: WithdrawalRequest,
    idempotencyKey: string,
  ): Promise<Withdrawal> => {
    // Retry logic is implemented in the store or here. Let's do it here for simplicity,
    // but the task says "при сетевой ошибке есть retry без потери введенных данных".
    // A simple fetch wrapper with 1 retry on network error (fetch throwing) or 5xx.
    let attempt = 0;
    const maxAttempts = 2; // 1 initial + 1 retry

    while (attempt < maxAttempts) {
      try {
        const response = await fetch('/api/v1/withdrawals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify(data),
        });

        if (response.ok) {
          return await response.json();
        }

        const responseData = await response.json().catch(() => ({}));

        // Don't retry on 4xx validation/conflict errors
        if (response.status >= 400 && response.status < 500) {
          throw new ApiError(
            response.status,
            responseData.error || 'Ошибка клиентского запроса',
          );
        }

        // It's a 5xx error, let it throw to the catch block to retry
        throw new Error(responseData.error || 'Ошибка сервера');
      } catch (error) {
        attempt++;
        if (error instanceof ApiError) {
          throw error; // Don't retry ApiError
        }
        if (attempt >= maxAttempts) {
          throw new Error(
            error instanceof Error
              ? error.message
              : 'Сетевая ошибка. Попробуйте еще раз.',
          );
        }
        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
    throw new Error('Неизвестная ошибка');
  },

  getWithdrawal: async (id: string): Promise<Withdrawal> => {
    const response = await fetch(`/api/v1/withdrawals/${id}`);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new ApiError(response.status, data.error || 'Заявка не найдена');
    }
    return response.json();
  },
};
