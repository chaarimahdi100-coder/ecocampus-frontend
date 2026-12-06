import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ToastService } from '../services/toast.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  if (auth.isAdmin()) {
    return true;
  }

  toast.warning('Accès Restreint', 'Cette section requiert les privilèges Administrateur EcoCampus.');
  router.navigate(['/app/dashboard']);
  return false;
};
