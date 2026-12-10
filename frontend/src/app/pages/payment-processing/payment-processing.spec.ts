import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { PaymentProcessing } from './payment-processing';
import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

describe('PaymentProcessing', () => {
  let component: PaymentProcessing;
  let fixture: ComponentFixture<PaymentProcessing>;

  const paymentServiceMock = {
    processPayments: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    paymentServiceMock.processPayments.mockReturnValue(
      of({
        month: 11,
        year: 2026,
        processedEmployees: 5
      })
    );

    await TestBed.configureTestingModule({
      imports: [PaymentProcessing],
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

    fixture = TestBed.createComponent(PaymentProcessing);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not process payments without a reference date', () => {
    const page = component as any;

    page.submitPayroll();

    expect(paymentServiceMock.processPayments).not.toHaveBeenCalled();
    expect(page.processSuccess()).toBe(false);
    expect(page.processError()).toBe(false);
  });

  it('should process payments with the selected reference date', () => {
    const page = component as any;

    page.referenceDate.set('2026-11-01');
    page.submitPayroll();

    expect(paymentServiceMock.processPayments)
      .toHaveBeenCalledWith('2026-11-01');

    expect(page.processSuccess()).toBe(true);
    expect(page.processError()).toBe(false);
    expect(page.isProcessing()).toBe(false);
  });

  it('should store the processing response', () => {
    const page = component as any;

    page.referenceDate.set('2026-11-01');
    page.submitPayroll();

    expect(page.processedMonth()).toBe(11);
    expect(page.processedYear()).toBe(2026);
    expect(page.processedEmployees()).toBe(5);
  });

  it('should handle processing errors', () => {
    const page = component as any;

    paymentServiceMock.processPayments.mockReturnValue(
      throwError(() => new Error('Processing error'))
    );

    page.referenceDate.set('2026-11-01');
    page.submitPayroll();

    expect(page.processError()).toBe(true);
    expect(page.processSuccess()).toBe(false);
    expect(page.isProcessing()).toBe(false);
  });

  it('should show processing state while waiting for the API', () => {
    const page = component as any;
    const subject = new Subject<any>();

    paymentServiceMock.processPayments.mockReturnValue(subject);

    page.referenceDate.set('2026-11-01');
    page.submitPayroll();

    expect(page.isProcessing()).toBe(true);

    subject.next({
      month: 11,
      year: 2026,
      processedEmployees: 5
    });
    subject.complete();

    expect(page.isProcessing()).toBe(false);
    expect(page.processSuccess()).toBe(true);
  });

  it('should reset previous messages when processing again', () => {
    const page = component as any;

    page.processSuccess.set(true);
    page.processError.set(true);
    page.referenceDate.set('2026-11-01');

    page.submitPayroll();

    expect(page.processSuccess()).toBe(true);
    expect(page.processError()).toBe(false);
  });

  it('should display the successful processing result', () => {
    const page = component as any;

    page.referenceDate.set('2026-11-01');
    page.submitPayroll();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;

    expect(text).toContain('payrollProcessed');
    expect(text).toContain('11/2026');
    expect(text).toContain('5');
    expect(text).toContain('employeesProcessed');
  });
});
