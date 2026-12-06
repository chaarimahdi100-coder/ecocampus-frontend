import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { environment } from '../../../environments/environment';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);

  let url = req.url;
  // If the request is a relative path starting with /api, adjust with environment.apiUrl
  if (url.startsWith('/api') && environment.apiUrl !== '/api') {
    url = `${environment.apiUrl}${url.substring(4)}`;
  }

  const modifiedReq = req.clone({
    url,
    setHeaders: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  });

  return next(modifiedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Une erreur imprévue est survenue.';

      if (error.error && typeof error.error === 'object' && error.error.message) {
        errorMessage = error.error.message;
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.status === 0) {
        errorMessage = 'Impossible de contacter le serveur backend Spring Boot (port 8085). Vérifiez qu’il est bien démarré.';
      } else if (error.status === 404) {
        errorMessage = 'Ressource introuvable sur le serveur.';
      } else if (error.status === 409) {
        errorMessage = error.error?.message || 'Conflit de données : cette ressource existe déjà ou contrainte violée.';
      } else if (error.status === 400) {
        errorMessage = error.error?.message || 'Données de requête invalides.';
      } else if (error.status >= 500) {
        errorMessage = 'Erreur interne du serveur backend.';
      }

      console.error(`[API Error ${error.status}]:`, errorMessage, error);

      return throwError(() => ({
        status: error.status,
        message: errorMessage,
        raw: error
      }));
    })
  );
};
