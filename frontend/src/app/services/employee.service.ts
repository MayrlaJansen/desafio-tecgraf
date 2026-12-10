import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Employee {
  cpf: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: string;
  active: boolean;
  baseSalary: number;
  address: string | null;
  type: string;
}

export interface ActiveEmployeeZipCode {
  employeeName: string;
  zipCode: string;
  address: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${inject(API_BASE_URL)}/employees`;

  findAllActive(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  findByCpf(cpf: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${cpf}`);
  }

  findActiveZipCodes(): Observable<ActiveEmployeeZipCode[]> {
    return this.http.get<ActiveEmployeeZipCode[]>(
      `${this.apiUrl}/active/zip-codes`
    );
  }
}
