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
import { RouterLink } from '@angular/router';
import localePt from '@angular/common/locales/pt';

import { forkJoin } from 'rxjs';

import {
  LucideHand,
  LucideSparkles,
  LucideUsers,
  LucideWallet,
  LucideChartColumn,
  LucideMapPin
} from '@lucide/angular';

import { LanguageService } from '../../services/language.service';
import { EmployeeService } from '../../services/employee.service';
import { PaymentService, Payment } from '../../services/payment.service';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-dashboard',
  imports: [
    CurrencyPipe, 
    RouterLink,
    LucideSparkles,
    LucideUsers,
    LucideWallet,
    LucideChartColumn,
    LucideMapPin
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  protected readonly totalEmployees = signal(0);
  protected readonly totalZipCodes = signal(0);
  protected readonly totalPayments = signal(0);
  protected readonly totalPayroll = signal(0);

  protected readonly isLoading = signal(false);
  protected readonly loadError = signal(false);

  protected readonly referenceDate = signal('');
  protected readonly isProcessing = signal(false);
  protected readonly processSuccess = signal(false);
  protected readonly processError = signal(false);
  protected readonly processedMonth = signal(0);
  protected readonly processedYear = signal(0);
  protected readonly processedEmployees = signal(0);
  protected readonly chartPayments = signal<Payment[]>([]);

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly employeeService: EmployeeService,
    private readonly paymentService: PaymentService,
    private readonly language: LanguageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    this.referenceDate.set(this.getLocalDate());
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    const today = new Date();
    const payrollDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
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
        this.chartPayments.set(
          [...payments].sort((a, b) => b.payment - a.payment)
        );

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

  protected submitPayroll(): void {
    if (!this.referenceDate()) return;

    this.isProcessing.set(true);
    this.processSuccess.set(false);
    this.processError.set(false);

    this.paymentService.processPayments(this.referenceDate()).subscribe({
      next: response => {
        this.processedMonth.set(response.month);
        this.processedYear.set(response.year);
        this.processedEmployees.set(response.processedEmployees);
        this.processSuccess.set(true);
        this.isProcessing.set(false);
        this.loadDashboardData();
      },
      error: () => {
        this.processError.set(true);
        this.isProcessing.set(false);
      }
    });
  }

  protected getPaymentBarWidth(payment: number): number {
    const maxPayment = Math.max(
      ...this.chartPayments().map(item => item.payment),
      0
    );

    if (maxPayment === 0) return 0;

    return (payment / maxPayment) * 100;
  }

  private getLocalDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }
}