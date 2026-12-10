import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { vi, afterEach } from 'vitest';
import { jsPDF } from 'jspdf';

import { PaymentExport } from './payment-export';
import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

describe('PaymentExport', () => {
  let component: PaymentExport;
  let fixture: ComponentFixture<PaymentExport>;

  const paymentServiceMock = {
    exportPayments: vi.fn(),
    findByMonthAndYear: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  const payments = [
    {
      cpf: '12345678901',
      firstName: 'Ana',
      lastName: 'Silva',
      payment: 3000
    },
    {
      cpf: '98765432100',
      firstName: 'Carlos',
      lastName: 'Santos',
      payment: 4000
    }
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    paymentServiceMock.exportPayments.mockReturnValue(
      of(new Blob(['cpf,nome,pagamento']))
    );

    paymentServiceMock.findByMonthAndYear.mockReturnValue(
      of(payments)
    );

    await TestBed.configureTestingModule({
      imports: [PaymentExport],
      providers: [
        {
          provide: PaymentService,
          useValue: paymentServiceMock
        },
        {
          provide: LanguageService,
          useValue: languageServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentExport);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with the current month and year', () => {
    const page = component as any;
    const today = new Date();

    expect(page.month()).toBe(today.getMonth() + 1);
    expect(page.year()).toBe(today.getFullYear());
  });

  it('should export CSV successfully', () => {
    const page = component as any;

    const createObjectURL = vi.fn(() => 'blob:test');
    const revokeObjectURL = vi.fn();

    vi.stubGlobal('URL', {
      createObjectURL,
      revokeObjectURL
    });

    const clickSpy = vi.spyOn(
      HTMLAnchorElement.prototype,
      'click'
    ).mockImplementation(() => {});

    page.month.set(3);
    page.year.set(2026);

    page.exportCsv();

    expect(paymentServiceMock.exportPayments)
      .toHaveBeenCalledWith(3, 2026);

    expect(createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test');

    expect(page.exportSuccess()).toBe(true);
    expect(page.exportError()).toBe(false);
    expect(page.isLoading()).toBe(false);
  });

  it('should reject an invalid month when exporting CSV', () => {
    const page = component as any;

    page.month.set(13);
    page.exportCsv();

    expect(page.invalidPeriod()).toBe(true);
    expect(paymentServiceMock.exportPayments).not.toHaveBeenCalled();
  });

  it('should reject an invalid year when exporting CSV', () => {
    const page = component as any;

    page.year.set(0);
    page.exportCsv();

    expect(page.invalidPeriod()).toBe(true);
    expect(paymentServiceMock.exportPayments).not.toHaveBeenCalled();
  });

  it('should handle CSV export errors', () => {
    const page = component as any;

    paymentServiceMock.exportPayments.mockReturnValue(
      throwError(() => new Error('Export error'))
    );

    page.exportCsv();

    expect(page.exportError()).toBe(true);
    expect(page.exportSuccess()).toBe(false);
    expect(page.isLoading()).toBe(false);
  });

  it('should show loading while CSV is being generated', () => {
    const page = component as any;
    const subject = new Subject<Blob>();

    paymentServiceMock.exportPayments.mockReturnValue(subject);

    page.exportCsv();

    expect(page.isLoading()).toBe(true);

    subject.next(new Blob(['test']));
    subject.complete();

    expect(page.isLoading()).toBe(false);
    expect(page.exportSuccess()).toBe(true);
  });


  it('should reject an invalid period when exporting PDF', () => {
    const page = component as any;

    page.month.set(0);
    page.exportPdf();

    expect(page.invalidPeriod()).toBe(true);
    expect(paymentServiceMock.findByMonthAndYear).not.toHaveBeenCalled();
  });

  it('should handle PDF export errors', () => {
    const page = component as any;

    paymentServiceMock.findByMonthAndYear.mockReturnValue(
      throwError(() => new Error('PDF error'))
    );

    page.exportPdf();

    expect(page.pdfError()).toBe(true);
    expect(page.pdfSuccess()).toBe(false);
    expect(page.isPdfLoading()).toBe(false);
  });

  it('should reset export messages when the period changes', () => {
    const page = component as any;

    page.exportSuccess.set(true);
    page.exportError.set(true);
    page.pdfSuccess.set(true);
    page.pdfError.set(true);
    page.invalidPeriod.set(true);

    page.onPeriodChange();

    expect(page.exportSuccess()).toBe(false);
    expect(page.exportError()).toBe(false);
    expect(page.pdfSuccess()).toBe(false);
    expect(page.pdfError()).toBe(false);
    expect(page.invalidPeriod()).toBe(false);
  });
});
