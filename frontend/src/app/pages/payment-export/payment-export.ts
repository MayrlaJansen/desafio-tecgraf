import {
  Component,
  signal,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { jsPDF } from 'jspdf';

import { PaymentService, Payment } from '../../services/payment.service';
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

  protected readonly isPdfLoading = signal(false);
  protected readonly pdfSuccess = signal(false);
  protected readonly pdfError = signal(false);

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

  protected exportPdf(): void {
    if (
      this.month() < 1 ||
      this.month() > 12 ||
      this.year() < 1
    ) {
      this.invalidPeriod.set(true);
      return;
    }

    this.invalidPeriod.set(false);
    this.pdfSuccess.set(false);
    this.pdfError.set(false);
    this.isPdfLoading.set(true);

    this.paymentService.findByMonthAndYear(
      this.month(),
      this.year()
    ).subscribe({
      next: payments => {
        if (this.isBrowser) {
          this.generatePdf(payments);
        }

        this.isPdfLoading.set(false);
        this.pdfSuccess.set(true);
      },
      error: () => {
        this.isPdfLoading.set(false);
        this.pdfError.set(true);
      }
    });
  }

  private generatePdf(payments: Payment[]): void {
    const doc = new jsPDF();

    const month = String(this.month()).padStart(2, '0');
    const year = this.year();

    doc.setFontSize(18);
    doc.text('Relatorio de pagamentos', 14, 20);

    doc.setFontSize(11);
    doc.text(`Periodo: ${month}/${year}`, 14, 30);

    doc.setFontSize(10);
    doc.text('CPF', 14, 45);
    doc.text('Funcionario', 65, 45);
    doc.text('Pagamento', 165, 45);

    doc.line(14, 48, 195, 48);

    let y = 57;
    let total = 0;

    if (payments.length === 0) {
      doc.text('Nenhum pagamento encontrado para o periodo.', 14, y);
    }

    payments.forEach(payment => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }

      const employeeName = `${payment.firstName} ${payment.lastName}`;
      const amount = payment.payment;

      doc.text(payment.cpf, 14, y);
      doc.text(employeeName.substring(0, 35), 65, y);
      doc.text(
        amount.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }),
        165,
        y
      );

      total += amount;
      y += 9;
    });

    if (payments.length > 0) {
      y += 5;
      doc.line(14, y, 195, y);
      y += 10;

      doc.setFontSize(12);
      doc.text(
        `Total: ${total.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        })}`,
        14,
        y
      );
    }

    doc.save(`payments-${year}-${month}.pdf`);
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }

  protected onPeriodChange(): void {
    this.exportSuccess.set(false);
    this.exportError.set(false);
    this.pdfSuccess.set(false);
    this.pdfError.set(false);
    this.invalidPeriod.set(false);
  }
}