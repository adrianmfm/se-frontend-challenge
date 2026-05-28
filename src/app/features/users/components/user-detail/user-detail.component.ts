import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { ErrorStateComponent } from '../../../../shared/components/error-state/error-state.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { UserStoreService } from '../../services/user-store.service';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    ErrorStateComponent,
    TranslateModule,
  ],
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss'],
})
export class UserDetailComponent implements OnInit, OnDestroy {
  readonly store = inject(UserStoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.store.loadUserById(id);
  }

  ngOnDestroy(): void {
    this.store.clearSelectedUser();
  }

  goBack(): void {
    this.router.navigate(['/users']);
  }

  editUser(): void {
    const user = this.store.selectedUser();
    if (user) this.router.navigate(['/users', user.id, 'edit']);
  }

  getRoleLabel(role: string): string {
    return this.translate.instant('ROLES.' + role.toUpperCase());
  }

  toggleActive(): void {
    const user = this.store.selectedUser();
    if (!user) return;

    const name = `${user.first_name} ${user.last_name}`;
    const dialogData: ConfirmDialogData = {
      title: this.translate.instant(user.active ? 'DIALOG.DEACTIVATE_TITLE' : 'DIALOG.ACTIVATE_TITLE'),
      message: this.translate.instant(user.active ? 'DIALOG.DEACTIVATE_MSG' : 'DIALOG.ACTIVATE_MSG', { name }),
      confirmLabel: this.translate.instant(user.active ? 'DIALOG.DEACTIVATE_CONFIRM' : 'DIALOG.ACTIVATE_CONFIRM'),
      cancelLabel: this.translate.instant('DIALOG.CANCEL'),
      danger: user.active,
    };

    this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data: dialogData,
        width: '400px',
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.store.updateUser(user.id, { active: !user.active }, updated => {
          this.toast.success(
            this.translate.instant(updated.active ? 'TOAST.ACTIVATED' : 'TOAST.DEACTIVATED'),
          );
        });
      });
  }

  deleteUser(): void {
    const user = this.store.selectedUser();
    if (!user) return;

    const name = `${user.first_name} ${user.last_name}`;
    const dialogData: ConfirmDialogData = {
      title: this.translate.instant('DIALOG.DELETE_TITLE'),
      message: this.translate.instant('DIALOG.DELETE_MSG', { name }),
      confirmLabel: this.translate.instant('DIALOG.DELETE_CONFIRM'),
      cancelLabel: this.translate.instant('DIALOG.CANCEL'),
      danger: true,
    };

    this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data: dialogData,
        width: '400px',
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;
        this.store.deleteUser(user.id, () => {
          this.toast.success(this.translate.instant('TOAST.DELETED'));
          this.router.navigate(['/users']);
        });
      });
  }

  getInitials(): string {
    const user = this.store.selectedUser();
    if (!user) return '';
    return `${user.first_name[0] ?? ''}${user.last_name[0] ?? ''}`.toUpperCase();
  }
}
