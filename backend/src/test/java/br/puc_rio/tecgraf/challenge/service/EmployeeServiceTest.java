package br.puc_rio.tecgraf.challenge.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.puc_rio.tecgraf.challenge.dto.ActiveEmployeeZipCodeResponse;
import br.puc_rio.tecgraf.challenge.entity.EmployeeEntity;
import br.puc_rio.tecgraf.challenge.repository.AttendanceRepository;
import br.puc_rio.tecgraf.challenge.repository.EmployeeRepository;
import br.puc_rio.tecgraf.challenge.repository.PaymentRepository;

import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;
import br.puc_rio.tecgraf.challenge.exception.ResourceNotFoundException;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

        @Mock
        private EmployeeRepository employeeRepository;

        @Mock
        private PaymentRepository paymentRepository;

        @Mock
        private AttendanceRepository attendanceRepository;

        @InjectMocks
        private EmployeeService employeeService;

        private EmployeeEntity employee(
                        String firstName,
                        String lastName,
                        String address,
                        boolean active) {

                return new EmployeeEntity(
                                new BigDecimal("12345678901"),
                                firstName,
                                lastName,
                                LocalDate.of(1990, 1, 10),
                                "F",
                                active,
                                new BigDecimal("3000.00"),
                                address,
                                "A");
        }

        @Test
        void shouldReturnZipCodeWithHyphen() {

                EmployeeEntity employee = employee(
                                "Ana",
                                "Silva",
                                "Rua A, São Luís - MA, CEP 65000000",
                                true);

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of(employee));

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals(1, result.size());
                assertEquals("65000-000", result.get(0).zipCode());
                assertEquals("Ana Silva", result.get(0).employeeName());
        }

        @Test
        void shouldKeepZipCodeWithExistingHyphen() {

                EmployeeEntity employee = employee(
                                "Maria",
                                "Souza",
                                "Rua B, São Luís - MA, CEP 65000-100",
                                true);

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of(employee));

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals("65000-100", result.get(0).zipCode());
        }

        @Test
        void shouldIgnoreEmployeesWithoutZipCode() {

                EmployeeEntity employee = employee(
                                "João",
                                "Santos",
                                "Rua C, São Luís - MA",
                                true);

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of(employee));

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals(0, result.size());
        }

        @Test
        void shouldIgnoreEmployeesWithNullAddress() {

                EmployeeEntity employee = employee(
                                "Pedro",
                                "Oliveira",
                                null,
                                true);

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of(employee));

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals(0, result.size());
        }

        @Test
        void shouldSortEmployeesByName() {

                EmployeeEntity maria = employee(
                                "Maria", "Souza", "CEP 65000-200", true);

                EmployeeEntity ana = employee(
                                "Ana", "Silva", "CEP 65000-100", true);

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of(maria, ana));

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals("Ana Silva", result.get(0).employeeName());
                assertEquals("Maria Souza", result.get(1).employeeName());
        }

        @Test
        void shouldReturnEmptyListWhenThereAreNoActiveEmployees() {

                when(employeeRepository.findByActiveTrue())
                                .thenReturn(List.of());

                List<ActiveEmployeeZipCodeResponse> result = employeeService.findActiveEmployeeZipCodes();

                assertEquals(0, result.size());
        }

        @Test
        void shouldRejectCpfWithInvalidFormat() {

                DomainValidationException exception = assertThrows(
                                DomainValidationException.class,
                                () -> employeeService.findByCpf(
                                                "12345",
                                                new java.util.Date()));

                assertEquals("employee.cpf.invalid", exception.getCode());
        }

        @Test
        void shouldRejectNullCpf() {

                DomainValidationException exception = assertThrows(
                                DomainValidationException.class,
                                () -> employeeService.findByCpf(
                                                null,
                                                new java.util.Date()));

                assertEquals("employee.cpf.invalid", exception.getCode());
        }

        @Test
        void shouldThrowExceptionWhenCpfDoesNotExist() {

                when(employeeRepository.findBySocialNumber(
                                new BigDecimal("12345678901")))
                                .thenReturn(java.util.Optional.empty());

                assertThrows(
                                ResourceNotFoundException.class,
                                () -> employeeService.findByCpf(
                                                "12345678901",
                                                new java.util.Date()));
        }
}
