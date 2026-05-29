import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { LoggerService } from '../../../core/services/logger.service';
import { ToastService } from '../../../shared/services/toast.service';
import {
  CreateUserDto,
  GetUsersParams,
  PaginatedResponse,
  UpdateUserDto,
  User,
  UserRole,
} from '../models/user.model';
import { UserApiService } from './user-api.service';

/** Contador para IDs temporales negativos (usuarios creados localmente). */
let localIdCounter = -1;

@Injectable({ providedIn: 'root' })
export class UserStoreService {
  // ── Estado privado ─────────────────────────────────────────────────────────
  private readonly _users = signal<User[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _total = signal(0);
  private readonly _page = signal(0);
  private readonly _pageSize = signal(10);
  private readonly _search = signal('');
  private readonly _roleFilter = signal<UserRole | ''>('');
  private readonly _activeFilter = signal<boolean | null>(null);
  private readonly _selectedUser = signal<User | null>(null);

  // Cambios locales — DummyJSON no persiste mutaciones
  private readonly _localCreated = signal<User[]>([]);
  private readonly _localUpdated = signal(new Map<number, User>());
  private readonly _localDeleted = signal(new Set<number>());

  // ── Señales públicas de solo lectura ───────────────────────────────────────
  readonly users = this._users.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly total = this._total.asReadonly();
  readonly page = this._page.asReadonly();
  readonly pageSize = this._pageSize.asReadonly();
  readonly search = this._search.asReadonly();
  readonly roleFilter = this._roleFilter.asReadonly();
  readonly activeFilter = this._activeFilter.asReadonly();
  readonly selectedUser = this._selectedUser.asReadonly();

  readonly isEmpty = computed(
    () => !this._loading() && this._users().length === 0 && !this._error(),
  );
  readonly hasError = computed(() => !this._loading() && this._error() !== null);

  private readonly userApi = inject(UserApiService);
  private readonly logger = inject(LoggerService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  // ── Acciones de consulta ───────────────────────────────────────────────────

  loadUsers(): void {
    this._loading.set(true);
    this._error.set(null);

    const params: GetUsersParams = {
      limit: this._pageSize(),
      skip: this._page() * this._pageSize(),
    };

    const source$ = this._search()
      ? this.userApi.searchUsers(this._search(), params)
      : this._roleFilter()
        ? this.userApi.getUsersByRole(this._roleFilter(), params)
        : this.userApi.getUsers(params);

    source$
      .pipe(
        catchError(err => {
          this.logger.error('loadUsers failed', err);
          this._error.set(err.message ?? this.translate.instant('ERROR.LOAD_USERS'));
          return EMPTY;
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe(response => {
        this.logger.debug('loadUsers success', { total: response.total });
        this.applyResponseToState(response);
      });
  }

  loadUserById(id: number): void {
    // ID negativo → usuario creado localmente, no existe en DummyJSON
    if (id < 0) {
      const local = this._localCreated().find(u => u.id === id);
      if (local) this._selectedUser.set(local);
      else this._error.set(this.translate.instant('ERROR.NOT_FOUND_LOCAL'));
      return;
    }

    this._loading.set(true);
    this._error.set(null);

    this.userApi
      .getUserById(id)
      .pipe(
        catchError(err => {
          this.logger.error('loadUserById failed', { id, err });
          this._error.set(err.message ?? this.translate.instant('ERROR.LOAD_USER'));
          return EMPTY;
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe(user => {
        // Aplicar edición local si existe
        const overridden = this._localUpdated().get(user.id) ?? user;
        this._selectedUser.set(overridden);
      });
  }

  setPage(page: number): void {
    this._page.set(page);
    this.loadUsers();
  }

  setPageSize(size: number): void {
    this._pageSize.set(size);
    this._page.set(0);
    this.loadUsers();
  }

  setSearch(query: string): void {
    this._search.set(query);
    this._page.set(0);
    this.loadUsers();
  }

  setRoleFilter(role: UserRole | ''): void {
    this._roleFilter.set(role);
    this._page.set(0);
    this.loadUsers();
  }

  setActiveFilter(active: boolean | null): void {
    this._activeFilter.set(active);
    this._page.set(0);
    this.loadUsers();
  }

  clearFilters(): void {
    this._search.set('');
    this._roleFilter.set('');
    this._activeFilter.set(null);
    this._page.set(0);
    this.loadUsers();
  }

  clearSelectedUser(): void {
    this._selectedUser.set(null);
  }

  // ── Acciones de mutación ───────────────────────────────────────────────────

  createUser(dto: CreateUserDto, onSuccess?: (user: User) => void): void {
    this._loading.set(true);
    this.userApi
      .createUser(dto)
      .pipe(
        catchError(err => {
          this._error.set(err.message);
          this.toast.error(err.message ?? this.translate.instant('ERROR.CREATE'));
          return EMPTY;
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe(() => {
        const newUser: User = {
          ...dto,
          id: localIdCounter--,
          image: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        this._localCreated.update(list => [newUser, ...list]);
        this._users.update(list => [newUser, ...list]);
        this._total.update(t => t + 1);
        this.logger.info('Usuario creado localmente', newUser);
        onSuccess?.(newUser);
      });
  }

  updateUser(id: number, dto: UpdateUserDto, onSuccess?: (user: User) => void): void {
    const applyUpdate = () => {
      const existing = this.findUserInState(id);
      if (!existing) return;
      const updated: User = { ...existing, ...dto, updated_at: new Date().toISOString() };
      this._localUpdated.update(m => new Map([...m, [id, updated]]));
      this._localCreated.update(list => list.map(u => (u.id === id ? updated : u)));
      this._users.update(list => list.map(u => (u.id === id ? updated : u)));
      if (this._selectedUser()?.id === id) this._selectedUser.set(updated);
      this.logger.info('Usuario actualizado localmente', updated);
      onSuccess?.(updated);
    };

    // Usuarios locales (ID negativo) no existen en DummyJSON — solo actualizar el estado
    if (id < 0) {
      applyUpdate();
      return;
    }

    this._loading.set(true);
    this.userApi
      .updateUser(id, dto)
      .pipe(
        catchError(err => {
          this._error.set(err.message);
          this.toast.error(err.message ?? this.translate.instant('ERROR.UPDATE'));
          return EMPTY;
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe(() => applyUpdate());
  }

  /**
   * Elimina un usuario de forma optimista:
   * lo quita de la UI de inmediato y revierte si la API falla.
   */
  deleteUser(id: number, onSuccess?: () => void): void {
    // Usuario local (ID negativo) — no existe en DummyJSON, solo limpiar el estado
    if (id < 0) {
      this._localCreated.update(list => list.filter(u => u.id !== id));
      this._users.update(list => list.filter(u => u.id !== id));
      this._total.update(t => Math.max(0, t - 1));
      if (this._selectedUser()?.id === id) this._selectedUser.set(null);
      this.logger.info('deleteUser (local) succeeded', { id });
      onSuccess?.();
      return;
    }

    // Snapshots para revertir en caso de error
    const prevUsers = this._users();
    const prevLocalCreated = this._localCreated();
    const prevLocalDeleted = this._localDeleted();
    const prevTotal = this._total();
    const prevSelected = this._selectedUser();

    // Aplicar eliminación en la UI inmediatamente
    this._localDeleted.update(s => new Set([...s, id]));
    this._localCreated.update(list => list.filter(u => u.id !== id));
    this._users.update(list => list.filter(u => u.id !== id));
    this._total.update(t => Math.max(0, t - 1));
    if (this._selectedUser()?.id === id) this._selectedUser.set(null);

    this.userApi
      .deleteUser(id)
      .pipe(
        catchError(err => {
          // Revertir al estado anterior
          this.logger.error('deleteUser failed, reverting', { id, err });
          this._users.set(prevUsers);
          this._localCreated.set(prevLocalCreated);
          this._localDeleted.set(prevLocalDeleted);
          this._total.set(prevTotal);
          this._selectedUser.set(prevSelected);
          this.toast.error(err.message ?? this.translate.instant('ERROR.DELETE'));
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.logger.info('deleteUser succeeded', { id });
        onSuccess?.();
      });
  }

  /**
   * Activa/desactiva un usuario de forma optimista:
   * cambia el estado en la UI de inmediato y revierte si la API falla.
   */
  toggleActive(id: number, onSuccess?: (user: User) => void): void {
    const previous = this.findUserInState(id);
    if (!previous) return;

    const optimistic: User = {
      ...previous,
      active: !previous.active,
      updated_at: new Date().toISOString(),
    };

    // Usuario local (ID negativo) — no existe en DummyJSON, solo actualizar el estado
    if (id < 0) {
      this.applyUserUpdate(id, optimistic);
      this.logger.info('toggleActive (local) succeeded', { id, active: optimistic.active });
      onSuccess?.(optimistic);
      return;
    }

    // Snapshot de _localUpdated para revertir exactamente
    const prevLocalUpdated = this._localUpdated();

    // Aplicar en la UI inmediatamente
    this.applyUserUpdate(id, optimistic);

    this.userApi
      .updateUser(id, { active: optimistic.active })
      .pipe(
        catchError(err => {
          // Revertir al estado anterior
          this.logger.error('toggleActive failed, reverting', { id, err });
          this._localUpdated.set(prevLocalUpdated);
          this._localCreated.update(list => list.map(u => (u.id === id ? previous : u)));
          this._users.update(list => list.map(u => (u.id === id ? previous : u)));
          if (this._selectedUser()?.id === id) this._selectedUser.set(previous);
          this.toast.error(err.message ?? this.translate.instant('ERROR.UPDATE'));
          return EMPTY;
        }),
      )
      .subscribe(() => {
        this.logger.info('toggleActive succeeded', { id, active: optimistic.active });
        onSuccess?.(optimistic);
      });
  }

  // ── Helpers privados ───────────────────────────────────────────────────────

  private applyResponseToState(response: PaginatedResponse<User>): void {
    const deleted = this._localDeleted();
    const updates = this._localUpdated();

    let users = response.data.filter(u => !deleted.has(u.id)).map(u => updates.get(u.id) ?? u);

    // Incluir creados localmente en la primera página sin búsqueda ni filtro de rol
    if (this._page() === 0 && !this._search() && !this._roleFilter()) {
      users = [...this._localCreated(), ...users];
    }

    const activeFilter = this._activeFilter();
    if (activeFilter !== null) {
      users = users.filter(u => u.active === activeFilter);
    }

    this._users.set(users);
    this._total.set(response.total + this._localCreated().length - deleted.size);
  }

  /** Aplica un usuario actualizado en todos los signals de estado relevantes. */
  private applyUserUpdate(id: number, user: User): void {
    this._localUpdated.update(m => new Map([...m, [id, user]]));
    this._localCreated.update(list => list.map(u => (u.id === id ? user : u)));
    this._users.update(list => list.map(u => (u.id === id ? user : u)));
    if (this._selectedUser()?.id === id) this._selectedUser.set(user);
  }

  private findUserInState(id: number): User | undefined {
    return (
      this._users().find(u => u.id === id) ??
      this._localCreated().find(u => u.id === id) ??
      this._selectedUser() ??
      undefined
    );
  }
}
