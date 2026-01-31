import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Observable, lastValueFrom, timeout, catchError } from 'rxjs';
import { RABBITMQ_SERVICE } from './constants';

@Injectable()
export class RabbitmqService {
  constructor(
    @Inject(RABBITMQ_SERVICE)
    private readonly client: ClientProxy,
  ) {}

  /**
   * Send a message and wait for a response (request-response pattern)
   */
  send<TResult = any, TInput = any>(
    pattern: string,
    data: TInput,
    timeoutMs: number = 30000,
  ): Observable<TResult> {
    return this.client.send<TResult, TInput>(pattern, data).pipe(
      timeout(timeoutMs),
      catchError((error) => {
        throw error;
      }),
    );
  }

  /**
   * Send a message and wait for a response (async/await version)
   */
  async sendAsync<TResult = any, TInput = any>(
    pattern: string,
    data: TInput,
    timeoutMs: number = 30000,
  ): Promise<TResult> {
    return lastValueFrom(this.send<TResult, TInput>(pattern, data, timeoutMs));
  }

  /**
   * Emit an event without waiting for a response (event-based pattern)
   */
  emit<TInput = any>(pattern: string, data: TInput): Observable<void> {
    return this.client.emit<void, TInput>(pattern, data);
  }

  /**
   * Emit an event without waiting for a response (async/await version)
   */
  async emitAsync<TInput = any>(pattern: string, data: TInput): Promise<void> {
    await lastValueFrom(this.emit(pattern, data));
  }

  /**
   * Connect to the RabbitMQ broker
   */
  async connect(): Promise<void> {
    await this.client.connect();
  }

  /**
   * Close the connection to the RabbitMQ broker
   */
  async close(): Promise<void> {
    await this.client.close();
  }
}
