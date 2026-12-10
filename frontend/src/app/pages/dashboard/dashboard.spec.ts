import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Dashboard } from './dashboard';
import { EmployeeService } from '../../services/employee.service';
import { PaymentService } from '../../services/payment.service';
import { LanguageService } from '../../services/language.service';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  const employeeServiceMock = {
    findAllActive: vi.fn(),
    findActiveZipCodes: vi.fn()
  };

  const paymentServiceMock = {
    findByMonthAndYear: vi.fn(),
    processPayments: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  const employees = [
    { cpf: '12345678901', firstName: 'Ana' },
    { cpf: '98765432100', firstName: 'Maria' }
  ];

  const zipCodes = [
    { zipCode: '65000000' },
    { zipCode: '65000001' }
  ];

  const payments = [
    {
      cpf: '12345678901',
      firstName: 'Ana',
      lastName: 'Silva',
      payment: 3000
    },
    {
      cpf: '98765432100',
      firstName: 'Maria',
      lastName: 'Santos',
      payment: 4000
    }
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    employeeServiceMock.findAllActive.mockReturnValue(of(employees));
    employeeServiceMock.findActiveZipCodes.mockReturnValue(of(zipCodes));
    paymentServiceMock.findByMonthAndYear.mockReturnValue(of(payments));
    paymentServiceMock.processPayments.mockReturnValue(
      of({
        month: 11,
        year: 2026,
        processedEmployees: 2
      })
    );

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: EmployeeService, useValue: employeeServiceMock },
        { provide: PaymentService, useValue: paymentServiceMock },
        { provide: LanguageService, useValue: languageServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load dashboard indicators', () => {
    const dashboard = component as any;

    expect(dashboard.totalEmployees()).toBe(2);
    expect(dashboard.totalZipCodes()).toBe(2);
    expect(dashboard.totalPayments()).toBe(2);
    expect(dashboard.totalPayroll()).toBe(7000);
    expect(dashboard.isLoading()).toBe(false);
  });

  it('should load payments sorted by highest value', () => {
    const dashboard = component as any;

    expect(dashboard.chartPayments()[0].payment).toBe(4000);
    expect(dashboard.chartPayments()[1].payment).toBe(3000);
  });

  it('should request payments for the previous month', () => {
    const today = new Date();
    const previousMonth = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      1
    );

    expect(paymentServiceMock.findByMonthAndYear).toHaveBeenCalledWith(
      previousMonth.getMonth() + 1,
      previousMonth.getFullYear()
    );
  });

  it('should calculate payment bar width correctly', () => {
    const dashboard = component as any;

    expect(dashboard.getPaymentBarWidth(4000)).toBe(100);
    expect(dashboard.getPaymentBarWidth(2000)).toBe(50);
  });

  it('should return zero when there are no payments', () => {
    const dashboard = component as any;

    dashboard.chartPayments.set([]);

    expect(dashboard.getPaymentBarWidth(1000)).toBe(0);
  });

  it('should handle dashboard loading errors', () => {
    employeeServiceMock.findAllActive.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    const dashboard = component as any;

    dashboard.loadDashboardData();

    expect(dashboard.loadError()).toBe(true);
    expect(dashboard.isLoading()).toBe(false);
  });

  it('should process payments successfully', () => {
    const dashboard = component as any;

    dashboard.submitPayroll();

    expect(paymentServiceMock.processPayments).toHaveBeenCalledWith(
      dashboard.referenceDate()
    );

    expect(dashboard.processSuccess()).toBe(true);
    expect(dashboard.processError()).toBe(false);
    expect(dashboard.processedMonth()).toBe(11);
    expect(dashboard.processedYear()).toBe(2026);
    expect(dashboard.processedEmployees()).toBe(2);

    expect(employeeServiceMock.findAllActive).toHaveBeenCalledTimes(2);
  });

  it('should handle payment processing errors', () => {
    paymentServiceMock.processPayments.mockReturnValue(
      throwError(() => new Error('Processing error'))
    );

    const dashboard = component as any;

    dashboard.submitPayroll();

    expect(dashboard.processError()).toBe(true);
    expect(dashboard.processSuccess()).toBe(false);
    expect(dashboard.isProcessing()).toBe(false);
  });

  it('should not process payments without a reference date', () => {
    const dashboard = component as any;

    dashboard.referenceDate.set('');

    dashboard.submitPayroll();

    expect(paymentServiceMock.processPayments).not.toHaveBeenCalled();
  });
});
