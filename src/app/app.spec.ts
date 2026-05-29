import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { App } from './app';

const translateMock = {
  instant: (k: string) => k,
  get: () => ({ subscribe: (fn: (v: string) => void) => fn('') }),
  onLangChange: { subscribe: () => ({}) },
  onTranslationChange: { subscribe: () => ({}) },
  onDefaultLangChange: { subscribe: () => ({}) },
  currentLang: 'es',
};

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: TranslateService, useValue: translateMock }],
    })
      // Sustituye templateUrl/styleUrl por inline para evitar resolución de archivos en jsdom
      .overrideComponent(App, { set: { template: '<router-outlet />', styles: [] } })
      .compileComponents();
  });

  it('should create the app component', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('isDarkMode should default to false', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance.isDarkMode()).toBe(false);
  });
});
