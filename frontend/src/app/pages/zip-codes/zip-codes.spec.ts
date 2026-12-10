import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { vi } from 'vitest';

import { ZipCodes } from './zip-codes';
import { EmployeeService } from '../../services/employee.service';
import { LanguageService } from '../../services/language.service';

describe('ZipCodes', () => {
  let component: ZipCodes;
  let fixture: ComponentFixture<ZipCodes>;

  const employeeServiceMock = {
    findActiveZipCodes: vi.fn()
  };

  const languageServiceMock = {
    translate: vi.fn((key: string) => key)
  };

  const zipCodes = [
    {
      employeeName: 'Ana Silva',
      zipCode: '65000000',
      address: 'Centro, São Luís - MA'
    },
    {
      employeeName: 'Carlos Santos',
      zipCode: '65010000',
      address: 'Cohama, São Luís - MA'
    },
    {
      employeeName: 'Maria Oliveira',
      zipCode: '65020000',
      address: 'Renascença, São Luís - MA'
    }
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    employeeServiceMock.findActiveZipCodes.mockReturnValue(of(zipCodes));

    await TestBed.configureTestingModule({
      imports: [ZipCodes],
      providers: [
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

    fixture = TestBed.createComponent(ZipCodes);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load ZIP codes on initialization', () => {
    const page = component as any;

    expect(employeeServiceMock.findActiveZipCodes).toHaveBeenCalled();
    expect(page.zipCodes()).toHaveLength(3);
    expect(page.isLoading()).toBe(false);
  });

  it('should display loaded ZIP codes in the table', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Ana Silva');
    expect(text).toContain('Carlos Santos');
    expect(text).toContain('65000000');
    expect(text).toContain('Centro, São Luís - MA');
  });

  it('should filter ZIP codes by entered digits', () => {
    const page = component as any;

    page.onSearchZipCode('6501');

    expect(page.filteredZipCodes()).toHaveLength(1);
    expect(page.filteredZipCodes()[0].employeeName).toBe('Carlos Santos');
  });

  it('should remove non-numeric characters from the search', () => {
    const page = component as any;

    page.onSearchZipCode('650.100-00');

    expect(page.searchZipCode()).toBe('65010000');
    expect(page.filteredZipCodes()).toHaveLength(1);
  });

  it('should limit the search to eight digits', () => {
    const page = component as any;

    page.onSearchZipCode('650100001234');

    expect(page.searchZipCode()).toBe('65010000');
    expect(page.searchZipCode()).toHaveLength(8);
  });

  it('should return all ZIP codes when the search is empty', () => {
    const page = component as any;

    page.onSearchZipCode('');

    expect(page.filteredZipCodes()).toHaveLength(3);
  });

  it('should show a message when no ZIP code matches the search', () => {
    const page = component as any;

    page.onSearchZipCode('99999999');
    fixture.detectChanges();

    expect(page.filteredZipCodes()).toHaveLength(0);
    expect(fixture.nativeElement.textContent).toContain('noZipCodeMatches');
  });

  it('should handle errors when loading ZIP codes', () => {
    const page = component as any;

    employeeServiceMock.findActiveZipCodes.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    page.loadZipCodes();

    expect(page.loadError()).toBe(true);
    expect(page.isLoading()).toBe(false);
  });

  it('should show loading while ZIP codes are being fetched', () => {
    const page = component as any;
    const subject = new Subject<any[]>();

    employeeServiceMock.findActiveZipCodes.mockReturnValue(subject);

    page.loadZipCodes();

    expect(page.isLoading()).toBe(true);

    subject.next(zipCodes);
    subject.complete();

    expect(page.isLoading()).toBe(false);
    expect(page.loadError()).toBe(false);
    expect(page.zipCodes()).toHaveLength(3);
  });
});
