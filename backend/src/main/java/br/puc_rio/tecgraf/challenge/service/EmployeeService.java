package br.puc_rio.tecgraf.challenge.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;

import org.springframework.stereotype.Service;

import br.puc_rio.tecgraf.challenge.Employee;
import br.puc_rio.tecgraf.challenge.FixedTermEmployee;
import br.puc_rio.tecgraf.challenge.Gender;
import br.puc_rio.tecgraf.challenge.InternEmployee;
import br.puc_rio.tecgraf.challenge.PermanentEmployee;
import br.puc_rio.tecgraf.challenge.ScholarshipHolderEmployee;
import br.puc_rio.tecgraf.challenge.entity.EmployeeEntity;
import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;
import br.puc_rio.tecgraf.challenge.exception.ResourceNotFoundException;
import br.puc_rio.tecgraf.challenge.repository.AttendanceRepository;
import br.puc_rio.tecgraf.challenge.repository.EmployeeRepository;
import br.puc_rio.tecgraf.challenge.repository.PaymentRepository;
import br.puc_rio.tecgraf.challenge.dto.EmployeeResponse;
import br.puc_rio.tecgraf.challenge.dto.ActiveEmployeeZipCodeResponse;

@Service
public class EmployeeService {

        private final EmployeeRepository employeeRepository;
        private final PaymentRepository paymentRepository;
        private final AttendanceRepository attendanceRepository;

        public EmployeeService(
                        EmployeeRepository employeeRepository,
                        PaymentRepository paymentRepository,
                        AttendanceRepository attendanceRepository) {

                this.employeeRepository = employeeRepository;
                this.paymentRepository = paymentRepository;
                this.attendanceRepository = attendanceRepository;
        }

        public Employee findByCpf(String cpf, Date referenceDate) {

                if (cpf == null || !cpf.matches("\\d{11}")) {
                        throw new DomainValidationException("employee.cpf.invalid");
                }

                if (referenceDate == null) {
                        throw new DomainValidationException(
                                        "salary.referenceDate.required");
                }

                BigDecimal socialNumber = new BigDecimal(cpf);

                EmployeeEntity entity = employeeRepository
                                .findBySocialNumber(socialNumber)
                                .orElseThrow(() -> new ResourceNotFoundException("employee.notFound"));

                return toDomain(entity, referenceDate);
        }

        public List<Employee> findAllActive(Date referenceDate) {

                if (referenceDate == null) {
                        throw new DomainValidationException(
                                        "salary.referenceDate.required");
                }

                return employeeRepository.findByActiveTrue()
                                .stream()
                                .map(entity -> toDomain(entity, referenceDate))
                                .toList();
        }

        private Employee toDomain(
                        EmployeeEntity entity,
                        Date referenceDate) {

                String cpf = String.format(
                                "%011d",
                                entity.getSocialNumber().longValueExact());

                Date birthDate = Date.from(
                                entity.getBirthDate()
                                                .atStartOfDay(ZoneId.systemDefault())
                                                .toInstant());

                Gender gender = Gender.fromCode(entity.getGender());

                return switch (entity.getType()) {

                        case "A" -> new PermanentEmployee(
                                        entity.getFirstName(),
                                        entity.getLastName(),
                                        cpf,
                                        birthDate,
                                        gender,
                                        entity.getBaseSalary());

                        case "B" -> new FixedTermEmployee(
                                        entity.getFirstName(),
                                        entity.getLastName(),
                                        cpf,
                                        birthDate,
                                        gender,
                                        entity.getBaseSalary());

                        case "C", "D" -> {
                                YearMonth payrollMonth = YearMonth
                                                .from(referenceDate.toInstant()
                                                                .atZone(ZoneId.systemDefault())
                                                                .toLocalDate())
                                                .minusMonths(1);

                                LocalDateTime start = payrollMonth
                                                .atDay(1)
                                                .atStartOfDay();

                                LocalDateTime end = payrollMonth
                                                .atEndOfMonth()
                                                .atTime(LocalTime.MAX);

                                List<LocalDate> attendanceDates = attendanceRepository
                                                .findByIdEmployeeSocialNumberAndIdEntranceBetween(
                                                                entity.getSocialNumber(),
                                                                start,
                                                                end)
                                                .stream()
                                                .map(attendance -> attendance.getId()
                                                                .getEntrance()
                                                                .toLocalDate())
                                                .toList();

                                if ("C".equals(entity.getType())) {
                                        yield new InternEmployee(
                                                        entity.getFirstName(),
                                                        entity.getLastName(),
                                                        cpf,
                                                        birthDate,
                                                        gender,
                                                        entity.getBaseSalary(),
                                                        attendanceDates);
                                }

                                yield new ScholarshipHolderEmployee(
                                                entity.getFirstName(),
                                                entity.getLastName(),
                                                cpf,
                                                birthDate,
                                                gender,
                                                entity.getBaseSalary(),
                                                attendanceDates);
                        }

                        default -> throw new IllegalStateException(
                                        "Unsupported employee type: " + entity.getType());
                };
        }

        public List<ActiveEmployeeZipCodeResponse> findActiveEmployeeZipCodes() {

                return employeeRepository.findByActiveTrue()
                                .stream()
                                .map(entity -> {
                                        String address = entity.getAddress() == null
                                                        ? ""
                                                        : entity.getAddress();

                                        String zipCode = java.util.regex.Pattern
                                                        .compile("\\b\\d{5}-?\\d{3}\\b")
                                                        .matcher(address)
                                                        .results()
                                                        .map(match -> match.group()
                                                                        .replaceAll("(\\d{5})(\\d{3})", "$1-$2"))
                                                        .findFirst()
                                                        .orElse("");

                                        String employeeName = entity.getFirstName()
                                                        + " " + entity.getLastName();

                                        return new ActiveEmployeeZipCodeResponse(
                                                        employeeName,
                                                        zipCode,
                                                        address);
                                })
                                .filter(response -> !response.zipCode().isEmpty())
                                .sorted(java.util.Comparator.comparing(
                                                ActiveEmployeeZipCodeResponse::employeeName))
                                .toList();
        }

        public List<EmployeeResponse> findAllActiveResponses() {

                return employeeRepository.findByActiveTrue()
                                .stream()
                                .map(this::toEmployeeResponse)
                                .toList();
        }

        public EmployeeResponse findEmployeeResponseByCpf(String cpf) {

                if (cpf == null || !cpf.matches("\\d{11}")) {
                        throw new DomainValidationException("employee.cpf.invalid");
                }

                EmployeeEntity entity = employeeRepository
                                .findBySocialNumber(new BigDecimal(cpf))
                                .orElseThrow(() -> new ResourceNotFoundException("employee.notFound"));

                return toEmployeeResponse(entity);
        }

        private EmployeeResponse toEmployeeResponse(EmployeeEntity entity) {

                String cpf = String.format(
                                "%011d",
                                entity.getSocialNumber().longValueExact());

                return new EmployeeResponse(
                                cpf,
                                entity.getFirstName(),
                                entity.getLastName(),
                                entity.getBirthDate(),
                                entity.getGender(),
                                entity.getActive(),
                                entity.getBaseSalary(),
                                entity.getAddress(),
                                entity.getType());
        }

}
