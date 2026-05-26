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

  private readonly roleLabels: Record<string, string> = {
    admin: 'Administrador',
    user: 'Usuario',
    guest: 'Invitado',
  };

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
    return this.roleLabels[role] ?? role;
  }

  toggleActive(): void {
    const user = this.store.selectedUser();
    if (!user) return;

    const dialogData: ConfirmDialogData = {
      title: `${user.active ? 'Desactivar' : 'Activar'} usuario`,
      message: `¿Estás seguro de que quieres ${user.active ? 'desactivar' : 'activar'} a ${user.first_name} ${user.last_name}?`,
      confirmLabel: user.active ? 'Desactivar' : 'Activar',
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
          this.toast.success(`Usuario ${updated.active ? 'activado' : 'desactivado'}.`);
        });
      });
  }

  deleteUser(): void {
    const user = this.store.selectedUser();
    if (!user) return;

    const dialogData: ConfirmDialogData = {
      title: 'Eliminar usuario',
      message: `¿Eliminar permanentemente a ${user.first_name} ${user.last_name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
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
          this.toast.success('Usuario eliminado.');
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
