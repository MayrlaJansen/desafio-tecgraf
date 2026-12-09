import { Injectable, Inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Language = 'pt' | 'en' | 'es';

const translations = {
  pt: {
    dashboard: 'Dashboard',
    home: 'Início',
    mainMenu: 'MENU PRINCIPAL',
    employees: 'Funcionários',
    processPayments: 'Processar pagamentos',
    history: 'Histórico',
    exportCsv: 'Exportar CSV',
    zipCodes: 'Consulta de CEPs',
    preferences: 'PREFERÊNCIAS',
    settings: 'Configurações',
    welcome: 'Olá! Bem-vinda',
    welcomeDescription: 'Acompanhe e gerencie os pagamentos dos funcionários.',
    totalEmployees: 'Total de funcionários',
    activeEmployees: 'Funcionários ativos',
    processedPayments: 'Pagamentos processados',
    systemRecords: 'Registros no sistema',
    monthlyPayroll: 'Folha do mês',
    totalProcessed: 'Valor total processado',
    registeredZipCodes: 'CEPs cadastrados',
    foundAddresses: 'Localizados nos endereços',
    payrollTitle: 'Processar folha de pagamento',
    payrollDescription: 'Calcule os pagamentos do mês anterior.',
    referenceDate: 'Data de referência',
    processButton: 'Processar pagamentos',
    quickActions: 'Ações rápidas',
    quickDescription: 'Acesse as principais funcionalidades.',
    developedBy: 'Desenvolvido por',
    lightMode: 'Ativar modo claro',
    darkMode: 'Ativar modo noturno',
    errorLoadingData: 'Não foi possível carregar os dados. Tente novamente em instantes.',
  },

  en: {
    dashboard: 'Dashboard',
    home: 'Home',
    mainMenu: 'MAIN MENU',
    employees: 'Employees',
    processPayments: 'Process payments',
    history: 'History',
    exportCsv: 'Export CSV',
    zipCodes: 'ZIP code lookup',
    preferences: 'PREFERENCES',
    settings: 'Settings',
    welcome: 'Hello! Welcome',
    welcomeDescription: 'Track and manage employee payments.',
    totalEmployees: 'Total employees',
    activeEmployees: 'Active employees',
    processedPayments: 'Processed payments',
    systemRecords: 'System records',
    monthlyPayroll: 'Monthly payroll',
    totalProcessed: 'Total amount processed',
    registeredZipCodes: 'Registered ZIP codes',
    foundAddresses: 'Found in addresses',
    payrollTitle: 'Process payroll',
    payrollDescription: 'Calculate payments for the previous month.',
    referenceDate: 'Reference date',
    processButton: 'Process payments',
    quickActions: 'Quick actions',
    quickDescription: 'Access the main features.',
    developedBy: 'Developed by',
    lightMode: 'Enable light mode',
    darkMode: 'Enable dark mode',
    errorLoadingData: 'Unable to load the data. Please try again in a few moments.',
  },

  es: {
    dashboard: 'Panel principal',
    home: 'Inicio',
    mainMenu: 'MENÚ PRINCIPAL',
    employees: 'Empleados',
    processPayments: 'Procesar pagos',
    history: 'Historial',
    exportCsv: 'Exportar CSV',
    zipCodes: 'Consulta de códigos postales',
    preferences: 'PREFERENCIAS',
    settings: 'Configuración',
    welcome: '¡Hola! Bienvenida',
    welcomeDescription: 'Consulta y administra los pagos de los empleados.',
    totalEmployees: 'Total de empleados',
    activeEmployees: 'Empleados activos',
    processedPayments: 'Pagos procesados',
    systemRecords: 'Registros en el sistema',
    monthlyPayroll: 'Nómina del mes',
    totalProcessed: 'Importe total procesado',
    registeredZipCodes: 'Códigos postales registrados',
    foundAddresses: 'Encontrados en las direcciones',
    payrollTitle: 'Procesar nómina',
    payrollDescription: 'Calcula los pagos del mes anterior.',
    referenceDate: 'Fecha de referencia',
    processButton: 'Procesar pagos',
    quickActions: 'Acciones rápidas',
    quickDescription: 'Accede a las funciones principales.',
    developedBy: 'Desarrollado por',
    lightMode: 'Activar modo claro',
    darkMode: 'Activar modo oscuro',
    errorLoadingData: 'No se pudieron cargar los datos. Inténtalo de nuevo en unos instantes.',
  }
};

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  readonly language = signal<Language>('pt');

  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const savedLanguage = localStorage.getItem('language');

      if (
        savedLanguage === 'pt' ||
        savedLanguage === 'en' ||
        savedLanguage === 'es'
      ) {
        this.language.set(savedLanguage);
      }
    }
  }

  setLanguage(language: Language): void {
    this.language.set(language);

    if (this.isBrowser) {
      localStorage.setItem('language', language);
    }
  }

  translate(key: keyof typeof translations.pt): string {
    return translations[this.language()][key];
  }
}
