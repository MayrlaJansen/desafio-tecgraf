import {
  Component,
  signal,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-payment-export',
  imports: [],
  templateUrl: './payment-export.html',
  styleUrl: './payment-export.scss'
})
export class PaymentExport {
  protected readonly month = signal(new Date().getMonth() + 1);
  protected readonly year = signal(new Date().getFullYear());

  protected readonly isLoading = signal(false);
  protected readonly exportSuccess = signal(false);
  protected readonly exportError = signal(false);
  protected readonly invalidPeriod = signal(false);

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly paymentService: PaymentService,
    private readonly language: LanguageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  protected exportCsv(): void {
    if (
      this.month() < 1 ||
      this.month() > 12 ||
      this.year() < 1
    ) {
      this.invalidPeriod.set(true);
      return;
    }

    this.invalidPeriod.set(false);
    this.exportSuccess.set(false);
    this.exportError.set(false);
    this.isLoading.set(true);

    this.paymentService.exportPayments(this.month(), this.year()).subscribe({
      next: blob => {
        if (this.isBrowser) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');

          link.href = url;
          link.download = `payments-${this.year()}-${String(this.month()).padStart(2, '0')}.csv`;

          link.click();
          URL.revokeObjectURL(url);
        }

        this.isLoading.set(false);
        this.exportSuccess.set(true);
      },
      error: () => {
        this.isLoading.set(false);
        this.exportError.set(true);
      }
    });
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }

  protected onPeriodChange(): void {
    this.exportSuccess.set(false);
    this.exportError.set(false);
    this.invalidPeriod.set(false);
  }
}