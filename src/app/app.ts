import { Component, OnInit, Renderer2, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';

import { LanguageService } from './core/services/language.service';

const DARK_MODE_KEY = 'darkMode';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    TranslateModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly renderer = inject(Renderer2);
  readonly langService = inject(LanguageService);
  readonly isDarkMode = signal(false);

  ngOnInit(): void {
    const saved = localStorage.getItem(DARK_MODE_KEY);
    if (saved === 'true') this.enableDark();
  }

  toggleDarkMode(): void {
    if (this.isDarkMode()) {
      this.disableDark();
    } else {
      this.enableDark();
    }
  }

  private enableDark(): void {
    this.isDarkMode.set(true);
    this.renderer.addClass(document.body, 'dark-theme');
    localStorage.setItem(DARK_MODE_KEY, 'true');
  }

  private disableDark(): void {
    this.isDarkMode.set(false);
    this.renderer.removeClass(document.body, 'dark-theme');
    localStorage.setItem(DARK_MODE_KEY, 'false');
  }
}
