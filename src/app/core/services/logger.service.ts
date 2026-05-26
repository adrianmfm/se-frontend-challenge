import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly enabled = environment.enableLogging;

  log(message: string, ...args: unknown[]): void {
    if (this.enabled) console.log(`[LOG] ${message}`, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    if (this.enabled) console.info(`[INFO] ${message}`, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.enabled) console.warn(`[WARN] ${message}`, ...args);
  }

  error(message: string, ...args: unknown[]): void {
    // Always log errors, even in production
    console.error(`[ERROR] ${message}`, ...args);
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.enabled && !environment.production) console.debug(`[DEBUG] ${message}`, ...args);
  }
}
