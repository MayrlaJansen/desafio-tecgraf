import {
  Component,
  signal,
  Inject,
  PLATFORM_ID,
  OnInit
} from '@angular/core';

import {
  isPlatformBrowser,
  CurrencyPipe,
  registerLocaleData
} from '@angular/common';

import localePt from '@angular/common/locales/pt';
import { forkJoin } from 'rxjs';

import { LanguageService, Language } from './services/language.service';
import { EmployeeService } from './services/employee.service';
import { PaymentService } from './services/payment.service';

registerLocaleData(localePt, 'pt-BR');

@Component({
  imports: [CurrencyPipe],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('frontend');
  protected readonly isDarkMode = signal(false);
  protected readonly language: LanguageService;

  protected readonly totalEmployees = signal(0);
  protected readonly totalZipCodes = signal(0);
  protected readonly totalPayments = signal(0);
  protected readonly totalPayroll = signal(0);

  protected readonly isLoading = signal(false);
  protected readonly loadError = signal(false);

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    languageService: LanguageService,
    private readonly employeeService: EmployeeService,
    private readonly paymentService: PaymentService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.language = languageService;
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    const savedTheme = localStorage.getItem('theme');
    this.setTheme(savedTheme === 'dark');

    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    const today = new Date();
    const payrollDate = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      1
    );

    const month = payrollDate.getMonth() + 1;
    const year = payrollDate.getFullYear();

    forkJoin({
      employees: this.employeeService.findAllActive(),
      zipCodes: this.employeeService.findActiveZipCodes(),
      payments: this.paymentService.findByMonthAndYear(month, year)
    }).subscribe({
      next: ({ employees, zipCodes, payments }) => {
        this.totalEmployees.set(employees.length);
        this.totalZipCodes.set(zipCodes.length);
        this.totalPayments.set(payments.length);

        const payrollTotal = payments.reduce(
          (total, payment) => total + payment.payment,
          0
        );

        this.totalPayroll.set(payrollTotal);
        this.isLoading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.isLoading.set(false);
      }
    });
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
