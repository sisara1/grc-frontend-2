import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

export function authGuard(allowedRoles?: UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.isLoggedIn()) {
      router.navigate(['/login']);
      return false;
    }

    if (allowedRoles && allowedRoles.length > 0) {
      if (!auth.hasRole(allowedRoles)) {
        router.navigate(['/dashboard']);
        return false;
      }
    }
    return true;
  };
}

export function guestGuard(): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (auth.isLoggedIn()) {
      router.navigate(['/dashboard']);
      return false;
    }
    return true;
  };
}
