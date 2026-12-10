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
        processing: 'Processando...',
        payrollProcessed: 'Folha processada com sucesso:',
        employeesProcessed: 'funcionários processados',
        payrollProcessError: 'Não foi possível processar a folha. Tente novamente.',
        employeeName: 'Nome',
        employeesTitle: 'Funcionários',
        employeesDescription: 'Consulte e gerencie os funcionários ativos.',
        refresh: 'Atualizar',
        searchEmployees: 'Pesquisar por nome ou CPF...',
        employeesCount: 'funcionários',
        gender: 'Gênero',
        baseSalary: 'Salário-base',
        type: 'Tipo',
        status: 'Status',
        active: 'Ativo',
        loadingEmployees: 'Carregando funcionários...',
        employeesLoadError: 'Não foi possível carregar os funcionários.',
        tryAgain: 'Tentar novamente',
        noEmployeesFound: 'Nenhum funcionário encontrado.',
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
        processing: 'Processing...',
        payrollProcessed: 'Payroll processed successfully:',
        employeesProcessed: 'employees processed',
        payrollProcessError: 'Unable to process payroll. Please try again.',
        employeeName: 'Name',
        employeesTitle: 'Employees',
        employeesDescription: 'View and manage active employees.',
        refresh: 'Refresh',
        searchEmployees: 'Search by name or CPF...',
        employeesCount: 'employees',
        gender: 'Gender',
        baseSalary: 'Base salary',
        type: 'Type',
        status: 'Status',
        active: 'Active',
        loadingEmployees: 'Loading employees...',
        employeesLoadError: 'Unable to load employees.',
        tryAgain: 'Try again',
        noEmployeesFound: 'No employees found.',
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
        processing: 'Procesando...',
        payrollProcessed: 'Nómina procesada correctamente:',
        employeesProcessed: 'empleados procesados',
        payrollProcessError: 'No se pudo procesar la nómina. Inténtalo de nuevo.',
        employeeName: 'Nombre',
        employeesTitle: 'Empleados',
        employeesDescription: 'Consulta y administra los empleados activos.',
        refresh: 'Actualizar',
        searchEmployees: 'Buscar por nombre o CPF...',
        employeesCount: 'empleados',
        gender: 'Género',
        baseSalary: 'Salario base',
        type: 'Tipo',
        status: 'Estado',
        active: 'Activo',
        loadingEmployees: 'Cargando empleados...',
        employeesLoadError: 'No se pudieron cargar los empleados.',
        tryAgain: 'Intentar de nuevo',
        noEmployeesFound: 'No se encontraron empleados.',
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
