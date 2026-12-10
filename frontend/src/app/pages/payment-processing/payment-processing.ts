import { Component, signal } from '@angular/core';

import { LucideWallet } from '@lucide/angular';

import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-payment-processing',
  imports: [LucideWallet],
  templateUrl: './payment-processing.html',
  styleUrl: './payment-processing.scss'
})
export class PaymentProcessing {
  protected readonly referenceDate = signal('');
  protected readonly isProcessing = signal(false);
  protected readonly processSuccess = signal(false);
  protected readonly processError = signal(false);
  protected readonly processedMonth = signal(0);
  protected readonly processedYear = signal(0);
  protected readonly processedEmployees = signal(0);

  constructor(
    private readonly paymentService: PaymentService,
    private readonly language: LanguageService
  ) {}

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
      },
      error: () => {
        this.processError.set(true);
        this.isProcessing.set(false);
      }
    });
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }
}