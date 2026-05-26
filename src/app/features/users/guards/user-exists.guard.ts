import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { EMPTY, catchError, map } from 'rxjs';
import { UserApiService } from '../services/user-api.service';

export const userExistsGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  const userApi = inject(UserApiService);
  const id = Number(route.paramMap.get('id'));

  if (!id || isNaN(id)) {
    router.navigate(['/users']);
    return false;
  }

  // Locally-created users have negative IDs and always exist
  if (id < 0) return true;

  return userApi.getUserById(id).pipe(
    map(() => true),
    catchError(() => {
      router.navigate(['/users']);
      return EMPTY;
    }),
  );
};
