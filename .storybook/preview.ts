import { type Preview, applicationConfig } from '@storybook/angular';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient } from '@angular/common/http';
import { TranslateLoader, TranslationObject, provideTranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

/** Traducciones inline para Storybook (sin servidor de desarrollo) */
const TRANSLATIONS: TranslationObject = {
  ERROR: { TITLE: 'Algo salió mal', RETRY: 'Reintentar', RETRY_ARIA: 'Reintentar carga' },
  ROLES: { ALL: 'Todos los roles', ADMIN: 'Administrador', USER: 'Usuario', GUEST: 'Invitado' },
  DIALOG: { CANCEL: 'Cancelar', CONFIRM: 'Confirmar' },
};

class InlineLoader implements TranslateLoader {
  getTranslation(_lang: string): Observable<TranslationObject> {
    return of(TRANSLATIONS);
  }
}

const preview: Preview = {
  decorators: [
    applicationConfig({
      providers: [
        provideAnimationsAsync(),
        provideHttpClient(),
        ...provideTranslateService({
          loader: { provide: TranslateLoader, useClass: InlineLoader },
          fallbackLang: 'es',
        }),
      ],
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#fafafa' },
        { name: 'dark',  value: '#1e1e2e' },
      ],
    },
  },
};

export default preview;
