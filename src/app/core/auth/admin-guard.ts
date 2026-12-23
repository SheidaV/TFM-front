import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Users } from '../services/users';

export const adminGuard: CanActivateFn = async () => {
  const users = inject(Users);
  const router = inject(Router);

  try {
    if ((await users.getMe()).is_admin) {
      return true;
    }
  } catch {
    return router.createUrlTree(['/login']);
  }

  return router.createUrlTree(['/dashboard']);
};
