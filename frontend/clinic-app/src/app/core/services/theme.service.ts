import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly THEME_KEY = 'clinic_theme';

  isDarkMode = signal<boolean>(localStorage.getItem(this.THEME_KEY) === 'dark');

  constructor() {
    // whenever the signal changes, update the DOM + persist it
    effect(() => {
      const isDark = this.isDarkMode();
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      localStorage.setItem(this.THEME_KEY, isDark ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.isDarkMode.update(v => !v);
  }
}