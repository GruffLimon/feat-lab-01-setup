export interface RetryOptions {
  readonly retries: number;
  readonly delayMs: number;
}

export async function withRetry<T>(operation: () => Promise<T>, options: RetryOptions): Promise<T> {
  let attempt = 0;

  while (true) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= options.retries) {
        throw error;
      }
      attempt += 1;
      await new Promise<void>((resolve) => {
        setTimeout(resolve, options.delayMs);
      });
    }
  }
}
