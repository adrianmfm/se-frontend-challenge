import { Routes } from '@angular/router';
import { userExistsGuard } from './guards/user-exists.guard';

export const usersRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/user-list/user-list.component').then(m => m.UserListComponent),
    title: 'Usuarios',
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/user-form/user-form.component').then(m => m.UserFormComponent),
    title: 'Crear usuario',
  },
  {
    path: ':id',
    canActivate: [userExistsGuard],
    loadComponent: () =>
      import('./components/user-detail/user-detail.component').then(m => m.UserDetailComponent),
    title: 'Detalle del usuario',
  },
  {
    path: ':id/edit',
    canActivate: [userExistsGuard],
    loadComponent: () =>
      import('./components/user-form/user-form.component').then(m => m.UserFormComponent),
    title: 'Editar usuario',
  },
];
