import {
  Component,
  signal,
  Inject,
  PLATFORM_ID,
  OnInit
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

import {
  LucideLayoutDashboard,
  LucideUsers,
  LucideWallet,
  LucideHistory,
  LucideDownload,
  LucideMapPin,
  LucideSettings,
  LucideSun,
  LucideMoon
} from '@lucide/angular';

import { LanguageService, Language } from './services/language.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideLayoutDashboard,
    LucideUsers,
    LucideWallet,
    LucideHistory,
    LucideDownload,
    LucideMapPin,
    LucideSun,
    LucideMoon],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly isDarkMode = signal(false);
  protected readonly language: LanguageService;

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    languageService: LanguageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.language = languageService;
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    const savedTheme = localStorage.getItem('theme');
    this.setTheme(savedTheme === 'dark');
  }

  protected toggleTheme(): void {
    this.setTheme(!this.isDarkMode());
  }

  protected changeLanguage(language: Language): void {
    this.language.setLanguage(language);
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }

  private setTheme(dark: boolean): void {
    this.isDarkMode.set(dark);

    if (!this.isBrowser) return;

    document.body.classList.toggle('dark-theme', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }
}