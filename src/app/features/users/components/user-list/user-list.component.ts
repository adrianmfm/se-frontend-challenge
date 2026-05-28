import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { User, UserRole } from '../../models/user.model';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../confirm-dialog/confirm-dialog.component';
import { UserStoreService } from '../../services/user-store.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatMenuModule,
    MatTooltipModule,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    TranslateModule,
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UserListComponent implements OnInit, OnDestroy {
  readonly store = inject(UserStoreService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly destroy$ = new Subject<void>();

  readonly displayedColumns = ['avatar', 'name', 'username', 'email', 'role', 'status', 'actions'];

  get roleOptions(): { label: string; value: UserRole | '' }[] {
    return [
      { label: this.translate.instant('ROLES.ALL'),   value: '' },
      { label: this.translate.instant('ROLES.ADMIN'), value: 'admin' },
      { label: this.translate.instant('ROLES.USER'),  value: 'user' },
      { label: this.translate.instant('ROLES.GUEST'), value: 'guest' },
    ];
  }

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly roleControl = new FormControl<UserRole | ''>('', { nonNullable: true });
  readonly activeControl = new FormControl<boolean | null>(null);

  ngOnInit(): void {
    this.store.loadUsers();

    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe(query => this.store.setSearch(query));

    this.roleControl.valueChanges.pipe(
      takeUntil(this.destroy$),
    ).subscribe(role => this.store.setRoleFilter(role ?? ''));

    this.activeControl.valueChanges.pipe(
      takeUntil(this.destroy$),
    ).subscribe(active => this.store.setActiveFilter(active));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onPageChange(event: PageEvent): void {
    if (event.pageSize !== this.store.pageSize()) {
      this.store.setPageSize(event.pageSize);
    } else {
      this.store.setPage(event.pageIndex);
    }
  }

  navigateTo(path: string[]): void {
    this.router.navigate(path);
  }

  viewUser(user: User): void {
    this.router.navigate(['/users', user.id]);
  }

  editUser(user: User): void {
    this.router.navigate(['/users', user.id, 'edit']);
  }

  createUser(): void {
    this.router.navigate(['/users', 'new']);
  }

  getRoleLabel(role: string): string {
    return this.translate.instant('ROLES.' + role.toUpperCase());
  }

  toggleActive(user: User): void {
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

  deleteUser(user: User): void {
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
        });
      });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.roleControl.setValue('');
    this.activeControl.setValue(null);
    this.store.clearFilters();
  }

  get hasActiveFilters(): boolean {
    return !!(this.searchControl.value || this.roleControl.value || this.activeControl.value !== null);
  }

  getInitials(user: User): string {
    return `${user.first_name[0] ?? ''}${user.last_name[0] ?? ''}`.toUpperCase();
  }
}
