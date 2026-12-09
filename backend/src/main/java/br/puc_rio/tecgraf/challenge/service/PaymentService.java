package br.puc_rio.tecgraf.challenge.service;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Date;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.nio.charset.StandardCharsets;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.puc_rio.tecgraf.challenge.Employee;
import br.puc_rio.tecgraf.challenge.entity.PaymentEntity;
import br.puc_rio.tecgraf.challenge.entity.PaymentId;
import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;
import br.puc_rio.tecgraf.challenge.exception.ResourceNotFoundException;
import br.puc_rio.tecgraf.challenge.repository.PaymentRepository;
import br.puc_rio.tecgraf.challenge.dto.PaymentHistoryResponse;
import br.puc_rio.tecgraf.challenge.repository.EmployeeRepository;
import br.puc_rio.tecgraf.challenge.dto.PaymentExportResponse;
import br.puc_rio.tecgraf.challenge.entity.EmployeeEntity;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final EmployeeService employeeService;
    private final EmployeeRepository employeeRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            EmployeeService employeeService,
            EmployeeRepository employeeRepository) {

        this.paymentRepository = paymentRepository;
        this.employeeService = employeeService;
        this.employeeRepository = employeeRepository;
    }

    @Transactional
    public int processPayments(Date referenceDate) {

        if (referenceDate == null) {
            throw new DomainValidationException(
                    "salary.referenceDate.required");
        }

        YearMonth payrollMonth = YearMonth.from(
                referenceDate.toInstant()
                        .atZone(ZoneId.systemDefault())
                        .toLocalDate())
                .minusMonths(1);

        List<Employee> activeEmployees = employeeService.findAllActive(referenceDate);

        List<PaymentEntity> payments = activeEmployees.stream()
                .map(employee -> {

                    BigDecimal socialNumber = new BigDecimal(employee.getSocialNumber());

                    BigDecimal salary = employee.computeSalary(referenceDate);

                    PaymentId paymentId = new PaymentId(
                            socialNumber,
                            (short) payrollMonth.getMonthValue(),
                            (short) payrollMonth.getYear());

                    return new PaymentEntity(paymentId, salary);
                })
                .toList();

        paymentRepository.saveAll(payments);

        return payments.size();
    }

    public List<PaymentHistoryResponse> findPaymentHistory(String cpf) {

        if (cpf == null || !cpf.matches("\\d{11}")) {
            throw new DomainValidationException("employee.cpf.invalid");
        }

        BigDecimal socialNumber = new BigDecimal(cpf);

        employeeRepository.findBySocialNumber(socialNumber)
                .orElseThrow(() -> new ResourceNotFoundException("employee.notFound"));

        return paymentRepository
                .findByIdEmployeeSocialNumberOrderByIdYearDescIdMonthDesc(
                        socialNumber)
                .stream()
                .map(payment -> new PaymentHistoryResponse(
                        payment.getId().getMonth(),
                        payment.getId().getYear(),
                        payment.getPayment()))
                .toList();
    }

    public List<PaymentExportResponse> findPaymentsForExport(
            Short month,
            Short year) {

        if (month == null || month < 1 || month > 12) {
            throw new DomainValidationException("payment.month.invalid");
        }

        if (year == null || year < 1) {
            throw new DomainValidationException("payment.year.invalid");
        }

        List<PaymentEntity> payments = paymentRepository.findByIdMonthAndIdYear(month, year);

        if (payments.isEmpty()) {
            return List.of();
        }

        List<BigDecimal> socialNumbers = payments.stream()
                .map(payment -> payment.getId().getEmployeeSocialNumber())
                .distinct()
                .toList();

        List<EmployeeEntity> employees = employeeRepository.findBySocialNumberIn(socialNumbers);

        Map<BigDecimal, EmployeeEntity> employeesBySocialNumber = new HashMap<>();

        for (EmployeeEntity employee : employees) {
            employeesBySocialNumber.put(
                    employee.getSocialNumber(),
                    employee);
        }

        List<PaymentExportResponse> result = new ArrayList<>();

        for (PaymentEntity payment : payments) {

            BigDecimal socialNumber = payment.getId().getEmployeeSocialNumber();

            EmployeeEntity employee = employeesBySocialNumber.get(socialNumber);

            if (employee == null) {
                throw new IllegalStateException(
                        "Employee not found for payment: " + socialNumber);
            }

            String cpf = String.format(
                    "%011d",
                    socialNumber.longValueExact());

            result.add(new PaymentExportResponse(
                    cpf,
                    employee.getFirstName(),
                    employee.getLastName(),
                    payment.getId().getMonth(),
                    payment.getId().getYear(),
                    payment.getPayment()));
        }

        return result;
    }

    public byte[] exportPaymentsCsv(Short month, Short year) {

        List<PaymentExportResponse> payments = findPaymentsForExport(month, year);

        StringBuilder csv = new StringBuilder();

        csv.append("\"CPF\",\"Nome\",\"Sobrenome\",\"Mês\",\"Ano\",\"Salário a receber\"\n");

        for (PaymentExportResponse payment : payments) {

            csv.append(csvValue(payment.cpf())).append(",");
            csv.append(csvValue(payment.firstName())).append(",");
            csv.append(csvValue(payment.lastName())).append(",");
            csv.append(csvValue(payment.month().toString())).append(",");
            csv.append(csvValue(payment.year().toString())).append(",");
            csv.append(csvValue(payment.payment().toPlainString()));
            csv.append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String csvValue(String value) {

        if (value == null) {
            return "\"\"";
        }

        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

}
