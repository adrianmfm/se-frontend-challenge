import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../services/logger.service';

/** Prefijos que no deben redirigirse a la API (assets estáticos, i18n, etc.) */
const PASSTHROUGH_PREFIXES = ['/i18n/', '/assets/'];

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);

  // 1. Añadir base URL solo a rutas de API (no a assets estáticos ni i18n)
  const isPassthrough = req.url.startsWith('http') ||
    PASSTHROUGH_PREFIXES.some(p => req.url.startsWith(p));
  let apiReq = isPassthrough
    ? req
    : req.clone({ url: `${environment.apiBaseUrl}${req.url}` });

  logger.debug(`HTTP ${apiReq.method} ${apiReq.url}`);

  // 2. Manejo centralizado de errores
  return next(apiReq).pipe(
    catchError((error: HttpErrorResponse) => {
      logger.error('HTTP Error', { url: error.url, status: error.status, message: error.message });
      return throwError(() => new Error(toUserMessage(error)));
    }),
  );
};

function toUserMessage(error: HttpErrorResponse): string {
  if (error.status === 0)   return 'Error de red. Verifica tu conexión.';
  if (error.status === 400) return 'Solicitud inválida.';
  if (error.status === 401) return 'No estás autorizado.';
  if (error.status === 403) return 'Acceso denegado.';
  if (error.status === 404) return 'Recurso no encontrado.';
  if (error.status >= 500)  return 'Error del servidor. Inténtalo de nuevo más tarde.';
  return error.message || 'Ocurrió un error inesperado.';
}
