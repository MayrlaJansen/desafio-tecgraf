import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { Employees } from './employees';
import { EmployeeService } from '../../services/employee.service';
import { LanguageService } from '../../services/language.service';

registerLocaleData(localePt, 'pt-BR');

describe('Employees', () => {
  let component: Employees;
  let fixture: ComponentFixture<Employees>;

  const employeeServiceMock = {
    findAllActive: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  const employees = [
    {
      cpf: '12345678901',
      firstName: 'Ana',
      lastName: 'Silva',
      gender: 'Feminino',
      baseSalary: 3000,
      type: 'PERMANENT'
    },
    {
      cpf: '98765432100',
      firstName: 'Carlos',
      lastName: 'Santos',
      gender: 'Masculino',
      baseSalary: 4000,
      type: 'FIXED_TERM'
    }
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    employeeServiceMock.findAllActive.mockReturnValue(of(employees));

    await TestBed.configureTestingModule({
      imports: [Employees],
      providers: [
        provideRouter([]),
        {
          provide: EmployeeService,
          useValue: employeeServiceMock
        },
        {
          provide: LanguageService,
          useValue: languageServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Employees);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load active employees on initialization', () => {
    const employeesPage = component as any;

    expect(employeeServiceMock.findAllActive).toHaveBeenCalled();
    expect(employeesPage.employees()).toHaveLength(2);
    expect(employeesPage.isLoading()).toBe(false);
  });

  it('should display employees in the table', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Ana');
    expect(text).toContain('Silva');
    expect(text).toContain('Carlos');
    expect(text).toContain('Santos');
    expect(text).toContain('12345678901');
    expect(text).toContain('98765432100');
  });

  it('should filter employees by name', () => {
    const employeesPage = component as any;

    employeesPage.searchTerm.set('Ana');

    expect(employeesPage.filteredEmployees()).toHaveLength(1);
    expect(employeesPage.filteredEmployees()[0].firstName).toBe('Ana');
  });

  it('should filter employees by CPF', () => {
    const employeesPage = component as any;

    employeesPage.searchTerm.set('98765432100');

    expect(employeesPage.filteredEmployees()).toHaveLength(1);
    expect(employeesPage.filteredEmployees()[0].firstName).toBe('Carlos');
  });

  it('should search names without case sensitivity or extra spaces', () => {
    const employeesPage = component as any;

    employeesPage.searchTerm.set('  ANA  ');

    expect(employeesPage.filteredEmployees()).toHaveLength(1);
    expect(employeesPage.filteredEmployees()[0].firstName).toBe('Ana');
  });

  it('should show the empty state when no employees match the search', () => {
    const employeesPage = component as any;

    employeesPage.searchTerm.set('Funcionario inexistente');
    fixture.detectChanges();

    expect(employeesPage.filteredEmployees()).toHaveLength(0);
    expect(fixture.nativeElement.textContent).toContain('noEmployeesFound');
  });

  it('should show the loading state while employees are being fetched', () => {
    const employeesPage = component as any;
    const subject = new Subject<any[]>();

    employeeServiceMock.findAllActive.mockReturnValue(subject);

    employeesPage.loadEmployees();
    fixture.detectChanges();

    expect(employeesPage.isLoading()).toBe(true);

    subject.next(employees);
    subject.complete();

    expect(employeesPage.isLoading()).toBe(false);
  });

  it('should handle errors when loading employees', () => {
    const employeesPage = component as any;

    employeeServiceMock.findAllActive.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    employeesPage.loadEmployees();

    expect(employeesPage.loadError()).toBe(true);
    expect(employeesPage.isLoading()).toBe(false);
  });

  it('should successfully reload employees after an error', () => {
    const employeesPage = component as any;

    employeeServiceMock.findAllActive.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    employeesPage.loadEmployees();

    expect(employeesPage.loadError()).toBe(true);

    employeeServiceMock.findAllActive.mockReturnValue(of(employees));

    employeesPage.loadEmployees();

    expect(employeesPage.loadError()).toBe(false);
    expect(employeesPage.isLoading()).toBe(false);
    expect(employeesPage.employees()).toHaveLength(2);
  });
});
