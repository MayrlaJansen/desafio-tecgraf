import {
  Component,
  signal,
  computed,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser, CurrencyPipe } from '@angular/common';

import { LucideRefreshCw } from '@lucide/angular';

import { EmployeeService, Employee } from '../../services/employee.service';
import { LanguageService } from '../../services/language.service';

@Component({
  imports: [CurrencyPipe, LucideRefreshCw],
  selector: 'app-employees',
  styleUrl: './employees.scss',
  templateUrl: './employees.html',
})
export class Employees implements OnInit {
  protected readonly employees = signal<Employee[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly loadError = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly filteredEmployees = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) return this.employees();

    return this.employees().filter(employee =>
      `${employee.firstName} ${employee.lastName}`
        .toLowerCase()
        .includes(term) ||
      employee.cpf.includes(term)
    );
  });

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly employeeService: EmployeeService,
    private readonly language: LanguageService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.loadEmployees();
    }
  }

  protected loadEmployees(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    this.employeeService.findAllActive().subscribe({
      next: employees => {
        this.employees.set(employees);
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
