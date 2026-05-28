import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Lang = 'es' | 'en';
const LANG_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);

  readonly currentLang = signal<Lang>('es');

  constructor() {
    // El idioma inicial ya fue cargado por APP_INITIALIZER; solo sincronizamos el signal.
    const saved = localStorage.getItem(LANG_KEY) as Lang | null;
    this.currentLang.set(saved === 'en' ? 'en' : 'es');
  }

  toggle(): void {
    const next: Lang = this.currentLang() === 'es' ? 'en' : 'es';
    this.currentLang.set(next);
    this.translate.use(next);
    localStorage.setItem(LANG_KEY, next);
  }
}
