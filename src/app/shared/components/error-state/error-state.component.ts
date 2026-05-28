import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, TranslateModule],
  template: `
    <div class="error-state" role="alert">
      <mat-icon class="error-icon" aria-hidden="true">error_outline</mat-icon>
      <h3 class="error-title">{{ 'ERROR.TITLE' | translate }}</h3>
      <p class="error-message">{{ message }}</p>
      <button mat-raised-button color="primary" (click)="retry.emit()" [attr.aria-label]="'ERROR.RETRY_ARIA' | translate">
        <mat-icon aria-hidden="true">refresh</mat-icon>
        {{ 'ERROR.RETRY' | translate }}
      </button>
    </div>
  `,
  styles: [`
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px 24px;
      text-align: center;
      gap: 16px;
    }
    .error-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #f44336;
    }
    .error-title {
      font-size: 1.25rem;
      font-weight: 500;
      margin: 0;
    }
    .error-message {
      color: var(--app-text-secondary);
      max-width: 400px;
      margin: 0;
    }
  `],
})
export class ErrorStateComponent {
  @Input() message = 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo.';
  @Output() retry = new EventEmitter<void>();
}
