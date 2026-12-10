import {
  Component,
  signal,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { LucideMapPin } from '@lucide/angular';

import { EmployeeService } from '../../services/employee.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-zip-codes',
  imports: [LucideMapPin],
  templateUrl: './zip-codes.html',
  styleUrl: './zip-codes.scss'
})
export class ZipCodes implements OnInit {
  protected readonly zipCodes = signal<string[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly loadError = signal(false);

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
      this.loadZipCodes();
    }
  }

  protected loadZipCodes(): void {
    this.isLoading.set(true);
    this.loadError.set(false);

    this.employeeService.findActiveZipCodes().subscribe({
      next: zipCodes => {
        this.zipCodes.set(zipCodes);
        this.isLoading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  protected formatZipCode(zipCode: string): string {
    return zipCode.replace(/^(\d{5})(\d{3})$/, '$1-$2');
  }

  protected t(key: Parameters<LanguageService['translate']>[0]): string {
    return this.language.translate(key);
  }
}