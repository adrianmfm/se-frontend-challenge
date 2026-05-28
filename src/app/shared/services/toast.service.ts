import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly translate: TranslateService,
  ) {}

  success(message: string): void {
    this.show(message, 'success-snackbar', 3000);
  }

  error(message: string): void {
    this.show(message, 'error-snackbar', 5000);
  }

  info(message: string): void {
    this.show(message, 'info-snackbar', 4000);
  }

  private show(message: string, panelClass: string, duration: number): void {
    const config: MatSnackBarConfig = {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [panelClass],
    };
    this.snackBar.open(message, this.translate.instant('TOAST.DISMISS'), config);
  }
}
