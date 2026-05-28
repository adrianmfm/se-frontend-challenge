import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly enabled = environment.enableLogging;

  /* eslint-disable no-console */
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
    console.error(`[ERROR] ${message}`, ...args);
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.enabled && !environment.production) console.debug(`[DEBUG] ${message}`, ...args);
  }
  /* eslint-enable no-console */
}
