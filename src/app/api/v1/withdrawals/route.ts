import { NextResponse } from 'next/server';
import { Withdrawal, WithdrawalRequest } from '@/types/withdrawal';
import { withdrawalsStore, idempotencyStore } from '@/lib/db';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  try {
    const idempotencyKey = request.headers.get('Idempotency-Key');

    if (!idempotencyKey) {
      return NextResponse.json(
        { error: 'Idempotency-Key header is required' },
        { status: 400 },
      );
    }

    // Checking for double submit / idempotency
    if (idempotencyStore.has(idempotencyKey)) {
      const withdrawalId = idempotencyStore.get(idempotencyKey)!;
      // 409 Conflict according to requirements
      return NextResponse.json(
        {
          error: 'Эта заявка уже находится в обработке. Пожалуйста, подождите.',
        },
        { status: 409 },
      );
    }

    const body: WithdrawalRequest = await request.json();

    // Basic validation
    if (!body.amount || body.amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }
    if (!body.destination) {
      return NextResponse.json(
        { error: 'Destination is required' },
        { status: 400 },
      );
    }

    // Simulate network processing delay (1 to 2 seconds)
    await sleep(1000 + Math.random() * 1000);

    // Simulate random network failure for testing (10% chance)
    if (Math.random() < 0.1) {
      return NextResponse.json(
        { error: 'Сетевая ошибка сервера (Случайная генерация)' },
        { status: 500 },
      );
    }

    // Create withdrawal
    const id = crypto.randomUUID();
    const withdrawal: Withdrawal = {
      id,
      amount: body.amount,
      destination: body.destination,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    // Save to memory stores
    withdrawalsStore.set(id, withdrawal);
    idempotencyStore.set(idempotencyKey, id);

    return NextResponse.json(withdrawal, { status: 201 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
