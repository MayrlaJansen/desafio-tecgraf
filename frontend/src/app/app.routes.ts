import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./pages/dashboard/dashboard').then(m => m.Dashboard)
    },
    {
        path: 'employees',
        loadComponent: () =>
            import('./pages/employees/employees').then(m => m.Employees)
    },
    {
        path: 'payment-history',
        loadComponent: () =>
            import('./pages/payment-history/payment-history').then(m => m.PaymentHistoryPage)
    },
    {
        path: 'payment-export',
        loadComponent: () =>
            import('./pages/payment-export/payment-export').then(m => m.PaymentExport)
    },
    {
        path: 'zip-codes',
        loadComponent: () =>
            import('./pages/zip-codes/zip-codes').then(m => m.ZipCodes)
    },
    {
        path: 'payment-processing',
        loadComponent: () =>
            import('./pages/payment-processing/payment-processing')
                .then(m => m.PaymentProcessing)
    },
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: '**',
        redirectTo: 'dashboard'
    }
];