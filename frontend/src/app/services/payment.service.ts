import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface Payment {
    cpf: string;
    firstName: string;
    lastName: string;
    month: number;
    year: number;
    payment: number;
}

export interface PaymentHistory {
    month: number;
    year: number;
    payment: number;
}

export interface ProcessPaymentRequest {
    referenceDate: string;
}

export interface ProcessPaymentResponse {
    processedEmployees: number;
    month: number;
    year: number;
}

@Injectable({
    providedIn: 'root'
})
export class PaymentService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl = `${inject(API_BASE_URL)}/payments`;

    findByMonthAndYear(month: number, year: number): Observable<Payment[]> {
        return this.http.get<Payment[]>(
            `${this.apiUrl}/summary?month=${month}&year=${year}`
        );
    }

    processPayments(referenceDate: string): Observable<ProcessPaymentResponse> {
        return this.http.post<ProcessPaymentResponse>(
            `${this.apiUrl}/process`,
            { referenceDate }
        );
    }

    findHistoryByCpf(cpf: string): Observable<PaymentHistory[]> {
        return this.http.get<PaymentHistory[]>(`${this.apiUrl}/${cpf}/history`);
    }

    exportPayments(month: number, year: number): Observable<Blob> {
        return this.http.get(
            `${this.apiUrl}/export?month=${month}&year=${year}`,
            { responseType: 'blob' }
        );
    }
}
