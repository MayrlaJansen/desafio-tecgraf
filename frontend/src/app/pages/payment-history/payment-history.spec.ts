import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { PaymentHistoryPage } from './payment-history';
import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

registerLocaleData(localePt, 'pt-BR');

describe('PaymentHistoryPage', () => {
  let component: PaymentHistoryPage;
  let fixture: ComponentFixture<PaymentHistoryPage>;

  const paymentServiceMock = {
    findHistoryByCpf: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  const history = [
    { month: 10, year: 2026, payment: 3000 },
    { month: 11, year: 2026, payment: 4000 }
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    paymentServiceMock.findHistoryByCpf.mockReturnValue(of(history));

    await TestBed.configureTestingModule({
      imports: [PaymentHistoryPage],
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

    fixture = TestBed.createComponent(PaymentHistoryPage);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reject a CPF with fewer than 11 digits', () => {
    const page = component as any;

    page.cpf.set('1234567890');
    page.search();

    expect(page.invalidCpf()).toBe(true);
    expect(paymentServiceMock.findHistoryByCpf).not.toHaveBeenCalled();
  });

  it('should not search when the CPF is invalid', () => {
    const page = component as any;

    page.cpf.set('abc');
    page.search();

    expect(page.invalidCpf()).toBe(true);
    expect(page.hasSearched()).toBe(false);
  });

  it('should remove CPF formatting before calling the service', () => {
    const page = component as any;

    page.cpf.set('123.456.789-01');
    page.search();

    expect(paymentServiceMock.findHistoryByCpf)
      .toHaveBeenCalledWith('12345678901');
  });

  it('should load payment history successfully', () => {
    const page = component as any;

    page.cpf.set('12345678901');
    page.search();

    expect(page.history()).toEqual(history);
    expect(page.hasSearched()).toBe(true);
    expect(page.isLoading()).toBe(false);
    expect(page.loadError()).toBe(false);
  });

  it('should display payment history in the table', () => {
    const page = component as any;

    page.cpf.set('12345678901');
    page.search();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;

    expect(text).toContain('10');
    expect(text).toContain('11');
    expect(text).toContain('2026');
    expect(text).toContain('3.000,00');
    expect(text).toContain('4.000,00');
  });

  it('should handle an empty payment history', () => {
    const page = component as any;

    paymentServiceMock.findHistoryByCpf.mockReturnValue(of([]));

    page.cpf.set('12345678901');
    page.search();
    fixture.detectChanges();

    expect(page.history()).toHaveLength(0);
    expect(page.hasSearched()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('noPaymentHistory');
  });

  it('should handle errors when searching payment history', () => {
    const page = component as any;

    paymentServiceMock.findHistoryByCpf.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    page.cpf.set('12345678901');
    page.search();

    expect(page.loadError()).toBe(true);
    expect(page.isLoading()).toBe(false);
    expect(page.hasSearched()).toBe(false);
  });

  it('should show loading while the history is being fetched', () => {
    const page = component as any;
    const subject = new Subject<any[]>();

    paymentServiceMock.findHistoryByCpf.mockReturnValue(subject);

    page.cpf.set('12345678901');
    page.search();

    expect(page.isLoading()).toBe(true);

    subject.next(history);
    subject.complete();

    expect(page.isLoading()).toBe(false);
    expect(page.hasSearched()).toBe(true);
  });

  it('should reset previous errors when starting a valid search', () => {
    const page = component as any;

    page.invalidCpf.set(true);
    page.loadError.set(true);
    page.hasSearched.set(true);

    page.cpf.set('12345678901');
    page.search();

    expect(page.invalidCpf()).toBe(false);
    expect(page.loadError()).toBe(false);
    expect(page.hasSearched()).toBe(true);
  });
});
