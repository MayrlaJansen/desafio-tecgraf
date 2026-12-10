import { Component, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { PaymentService, PaymentHistory } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-payment-history',
  imports: [CurrencyPipe],
  templateUrl: './payment-history.html',
  styleUrl: './payment-history.scss'
})
export class PaymentHistoryPage {
  protected readonly cpf = signal('');
  protected readonly history = signal<PaymentHistory[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly hasSearched = signal(false);
  protected readonly loadError = signal(false);
  protected readonly invalidCpf = signal(false);

  constructor(
    private readonly paymentService: PaymentService,
    private readonly language: LanguageService
  ) {}

  protected search(): void {
    const cpf = this.cpf().replace(/\D/g, '');

    if (cpf.length !== 11) {
      this.invalidCpf.set(true);
      return;
    }

    this.invalidCpf.set(false);
    this.isLoading.set(true);
    this.hasSearched.set(false);
    this.loadError.set(false);

    this.paymentService.findHistoryByCpf(cpf).subscribe({
      next: payments => {
        this.history.set(payments);
        this.hasSearched.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }
}