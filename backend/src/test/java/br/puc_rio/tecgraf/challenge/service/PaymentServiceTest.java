
package br.puc_rio.tecgraf.challenge.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.ArrayList;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.puc_rio.tecgraf.challenge.Employee;
import br.puc_rio.tecgraf.challenge.dto.PaymentExportResponse;
import br.puc_rio.tecgraf.challenge.entity.EmployeeEntity;
import br.puc_rio.tecgraf.challenge.entity.PaymentEntity;
import br.puc_rio.tecgraf.challenge.entity.PaymentId;
import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;
import br.puc_rio.tecgraf.challenge.exception.ResourceNotFoundException;
import br.puc_rio.tecgraf.challenge.repository.EmployeeRepository;
import br.puc_rio.tecgraf.challenge.repository.PaymentRepository;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private EmployeeService employeeService;

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private PaymentService paymentService;

    @Test
    void shouldThrowExceptionWhenReferenceDateIsNull() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.processPayments(null));

        verifyNoInteractions(
                paymentRepository,
                employeeService,
                employeeRepository);
    }

    @Test
    void shouldProcessPaymentsForActiveEmployees() {

        Date referenceDate = date(2026, 12, 10);

        Employee employee = mock(Employee.class);

        when(employee.getSocialNumber()).thenReturn("12345678901");
        when(employee.computeSalary(referenceDate))
                .thenReturn(new BigDecimal("3500.00"));

        when(employeeService.findAllActive(referenceDate))
                .thenReturn(List.of(employee));

        int result = paymentService.processPayments(referenceDate);

        assertEquals(1, result);

        ArgumentCaptor<Iterable<PaymentEntity>> captor = ArgumentCaptor.forClass(Iterable.class);

        verify(paymentRepository).saveAll(captor.capture());

        List<PaymentEntity> savedPayments = new ArrayList<>();
        captor.getValue().forEach(savedPayments::add);

        assertEquals(1, savedPayments.size());

        PaymentEntity payment = savedPayments.get(0);

        assertEquals(
                new BigDecimal("12345678901"),
                payment.getId().getEmployeeSocialNumber());

        assertEquals(Short.valueOf((short) 11), payment.getId().getMonth());
        assertEquals(Short.valueOf((short) 2026), payment.getId().getYear());
        assertEquals(new BigDecimal("3500.00"), payment.getPayment());
    }

    @Test
    void shouldReturnZeroWhenThereAreNoActiveEmployees() {

        Date referenceDate = date(2026, 12, 10);

        when(employeeService.findAllActive(referenceDate))
                .thenReturn(List.of());

        int result = paymentService.processPayments(referenceDate);

        assertEquals(0, result);

        verify(paymentRepository).saveAll(argThat(
                payments -> !payments.iterator().hasNext()));
    }

    @Test
    void shouldThrowExceptionWhenCpfIsInvalid() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentHistory("123"));

        verifyNoInteractions(employeeRepository, paymentRepository);
    }

    @Test
    void shouldThrowExceptionWhenCpfIsNull() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentHistory(null));

        verifyNoInteractions(employeeRepository, paymentRepository);
    }

    @Test
    void shouldThrowExceptionWhenEmployeeDoesNotExistInHistory() {

        BigDecimal cpf = new BigDecimal("12345678901");

        when(employeeRepository.findBySocialNumber(cpf))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> paymentService.findPaymentHistory("12345678901"));

        verify(paymentRepository, never())
                .findByIdEmployeeSocialNumberOrderByIdYearDescIdMonthDesc(cpf);
    }

    @Test
    void shouldReturnPaymentHistoryForEmployee() {

        BigDecimal cpf = new BigDecimal("12345678901");

        when(employeeRepository.findBySocialNumber(cpf))
                .thenReturn(Optional.of(employeeEntity(cpf, "Ana", "Silva")));

        PaymentEntity payment = new PaymentEntity(
                new PaymentId(cpf, (short) 11, (short) 2026),
                new BigDecimal("3500.00"));

        when(paymentRepository
                .findByIdEmployeeSocialNumberOrderByIdYearDescIdMonthDesc(cpf))
                .thenReturn(List.of(payment));

        var result = paymentService.findPaymentHistory("12345678901");

        assertEquals(1, result.size());
        assertEquals((short) 11, result.get(0).month());
        assertEquals((short) 2026, result.get(0).year());
        assertEquals(new BigDecimal("3500.00"), result.get(0).payment());
    }

    @Test
    void shouldThrowExceptionWhenExportMonthIsNull() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentsForExport(null, (short) 2026));

        verifyNoInteractions(paymentRepository, employeeRepository);
    }

    @Test
    void shouldThrowExceptionWhenExportMonthIsInvalid() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentsForExport((short) 13, (short) 2026));

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentsForExport((short) 0, (short) 2026));

        verifyNoInteractions(paymentRepository, employeeRepository);
    }

    @Test
    void shouldThrowExceptionWhenExportYearIsNull() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentsForExport((short) 11, null));

        verifyNoInteractions(paymentRepository, employeeRepository);
    }

    @Test
    void shouldThrowExceptionWhenExportYearIsInvalid() {

        assertThrows(
                DomainValidationException.class,
                () -> paymentService.findPaymentsForExport((short) 11, (short) 0));

        verifyNoInteractions(paymentRepository, employeeRepository);
    }

    @Test
    void shouldReturnEmptyListWhenThereAreNoPaymentsToExport() {

        when(paymentRepository.findByIdMonthAndIdYear(
                (short) 11, (short) 2026))
                .thenReturn(List.of());

        var result = paymentService.findPaymentsForExport(
                (short) 11, (short) 2026);

        assertTrue(result.isEmpty());

        verifyNoInteractions(employeeRepository);
    }

    @Test
    void shouldReturnPaymentDataForExport() {

        BigDecimal cpf = new BigDecimal("12345678901");

        PaymentEntity payment = new PaymentEntity(
                new PaymentId(cpf, (short) 11, (short) 2026),
                new BigDecimal("3500.00"));

        EmployeeEntity employee = employeeEntity(cpf, "Ana", "Silva");

        when(paymentRepository.findByIdMonthAndIdYear(
                (short) 11, (short) 2026))
                .thenReturn(List.of(payment));

        when(employeeRepository.findBySocialNumberIn(List.of(cpf)))
                .thenReturn(List.of(employee));

        List<PaymentExportResponse> result = paymentService.findPaymentsForExport(
                (short) 11, (short) 2026);

        assertEquals(1, result.size());
        assertEquals("12345678901", result.get(0).cpf());
        assertEquals("Ana", result.get(0).firstName());
        assertEquals("Silva", result.get(0).lastName());
        assertEquals((short) 11, result.get(0).month());
        assertEquals((short) 2026, result.get(0).year());
        assertEquals(new BigDecimal("3500.00"), result.get(0).payment());
    }

    @Test
    void shouldThrowExceptionWhenEmployeeOfPaymentDoesNotExist() {

        BigDecimal cpf = new BigDecimal("12345678901");

        PaymentEntity payment = new PaymentEntity(
                new PaymentId(cpf, (short) 11, (short) 2026),
                new BigDecimal("3500.00"));

        when(paymentRepository.findByIdMonthAndIdYear(
                (short) 11, (short) 2026))
                .thenReturn(List.of(payment));

        when(employeeRepository.findBySocialNumberIn(List.of(cpf)))
                .thenReturn(List.of());

        assertThrows(
                IllegalStateException.class,
                () -> paymentService.findPaymentsForExport(
                        (short) 11, (short) 2026));
    }

    @Test
    void shouldExportPaymentsAsCsv() {

        BigDecimal cpf = new BigDecimal("12345678901");

        PaymentEntity payment = new PaymentEntity(
                new PaymentId(cpf, (short) 11, (short) 2026),
                new BigDecimal("3500.00"));

        EmployeeEntity employee = employeeEntity(cpf, "Ana", "Silva");

        when(paymentRepository.findByIdMonthAndIdYear(
                (short) 11, (short) 2026))
                .thenReturn(List.of(payment));

        when(employeeRepository.findBySocialNumberIn(List.of(cpf)))
                .thenReturn(List.of(employee));

        String csv = new String(
                paymentService.exportPaymentsCsv((short) 11, (short) 2026),
                java.nio.charset.StandardCharsets.UTF_8);

        assertTrue(csv.startsWith(
                "\"CPF\",\"Nome\",\"Sobrenome\",\"Mês\",\"Ano\",\"Salário a receber\"\n"));

        assertTrue(csv.contains(
                "\"12345678901\",\"Ana\",\"Silva\",\"11\",\"2026\",\"3500.00\""));
    }

    @Test
    void shouldExportCsvWithOnlyHeaderWhenThereAreNoPayments() {

        when(paymentRepository.findByIdMonthAndIdYear(
                (short) 11, (short) 2026))
                .thenReturn(List.of());

        String csv = new String(
                paymentService.exportPaymentsCsv((short) 11, (short) 2026),
                java.nio.charset.StandardCharsets.UTF_8);

        assertEquals(
                "\"CPF\",\"Nome\",\"Sobrenome\",\"Mês\",\"Ano\",\"Salário a receber\"\n",
                csv);

        verifyNoInteractions(employeeRepository);
    }

    private Date date(int year, int month, int day) {

        return Date.from(
                LocalDate.of(year, month, day)
                        .atStartOfDay(ZoneId.systemDefault())
                        .toInstant());
    }

    private EmployeeEntity employeeEntity(
            BigDecimal cpf,
            String firstName,
            String lastName) {

        return new EmployeeEntity(
                cpf,
                firstName,
                lastName,
                LocalDate.of(1995, 5, 10),
                "M",
                true,
                new BigDecimal("3000.00"),
                "Rua de Teste, 65000000",
                "A");
    }
}
