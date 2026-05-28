import { APP_INITIALIZER, ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { TranslateLoader, TranslateService, TranslationObject, provideTranslateService } from '@ngx-translate/core';

import { routes } from './app.routes';
import { apiInterceptor } from './core/interceptors/api.interceptor';

/** Loader minimalista: GET /i18n/{lang}.json */
function createTranslateLoader(http: HttpClient): TranslateLoader {
  return {
    getTranslation: (lang: string) => http.get<TranslationObject>(`/i18n/${lang}.json`),
  };
}

/** Precarga el idioma guardado (o 'es') antes de que renderice el primer componente. */
function initTranslations(translate: TranslateService): () => Promise<void> {
  return () => {
    const saved = localStorage.getItem('lang');
    const lang = saved === 'en' ? 'en' : 'es';
    return translate.use(lang).toPromise().then(() => undefined);
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(withInterceptors([apiInterceptor])),
    provideAnimationsAsync(),
    ...provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient],
      },
      fallbackLang: 'es',
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: initTranslations,
      deps: [TranslateService],
      multi: true,
    },
  ],
};
