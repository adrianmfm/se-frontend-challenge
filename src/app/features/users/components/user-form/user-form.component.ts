import { Component, OnDestroy, OnInit, effect, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { ToastService } from '../../../../shared/services/toast.service';
import { CreateUserDto, UserRole } from '../../models/user.model';
import { UserStoreService } from '../../services/user-store.service';

const VALID_ROLES: string[] = ['admin', 'user', 'guest'];

/** Validador: el nombre de usuario no debe contener espacios. */
function noSpaces(control: AbstractControl): ValidationErrors | null {
  return /\s/.test(control.value ?? '') ? { noSpaces: true } : null;
}

/** Validador: el rol debe ser uno de los valores permitidos. */
function validRole(control: AbstractControl): ValidationErrors | null {
  return control.value && !VALID_ROLES.includes(control.value) ? { invalidRole: true } : null;
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent implements OnInit, OnDestroy {
  readonly store = inject(UserStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  isEditMode = false;
  userId: number | null = null;

  constructor() {
    // Precarga los datos del usuario cuando la señal se resuelve (edición)
    effect(() => {
      const user = this.store.selectedUser();
      if (user && this.isEditMode) {
        this.form.patchValue({
          first_name: user.first_name,
          last_name: user.last_name,
          username: user.username,
          email: user.email,
          role: user.role,
          active: user.active,
        });
      }
    });
  }

  get roleOptions(): { label: string; value: UserRole }[] {
    return [
      { label: this.translate.instant('ROLES.ADMIN'), value: 'admin' },
      { label: this.translate.instant('ROLES.USER'), value: 'user' },
      { label: this.translate.instant('ROLES.GUEST'), value: 'guest' },
    ];
  }

  form = this.fb.nonNullable.group({
    first_name: ['', [Validators.required, Validators.maxLength(50)]],
    last_name: ['', [Validators.required, Validators.maxLength(50)]],
    username: [
      '',
      [Validators.required, Validators.minLength(3), Validators.maxLength(30), noSpaces],
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    role: ['user' as UserRole, [Validators.required, validRole]],
    active: [true],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.userId = Number(idParam);
      this.store.loadUserById(this.userId);
    }
  }

  ngOnDestroy(): void {
    this.store.clearSelectedUser();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto: CreateUserDto = this.form.getRawValue();

    if (this.isEditMode && this.userId !== null) {
      this.store.updateUser(this.userId, dto, user => {
        this.toast.success(
          this.translate.instant('TOAST.UPDATED', { name: `${user.first_name} ${user.last_name}` }),
        );
        this.router.navigate(['/users', this.userId]);
      });
    } else {
      this.store.createUser(dto, user => {
        this.toast.success(
          this.translate.instant('TOAST.CREATED', { name: `${user.first_name} ${user.last_name}` }),
        );
        this.router.navigate(['/users']);
      });
    }
  }

  cancel(): void {
    if (this.isEditMode && this.userId) {
      this.router.navigate(['/users', this.userId]);
    } else {
      this.router.navigate(['/users']);
    }
  }

  fieldError(field: string, error: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.hasError(error) && (ctrl.dirty || ctrl.touched));
  }

  fieldTouched(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && (ctrl.dirty || ctrl.touched));
  }
}
