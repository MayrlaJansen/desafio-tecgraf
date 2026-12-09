
package br.puc_rio.tecgraf.challenge;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;

public abstract class AttendanceBasedEmployee extends Employee {

    private static final BigDecimal WEEKEND_ATTENDANCE_PAYMENT =
            new BigDecimal("40.00");

    private final List<LocalDate> attendanceDates;

    protected AttendanceBasedEmployee(
            String firstName,
            String lastName,
            String socialNumber,
            Date birthDate,
            Gender gender,
            BigDecimal baseSalary,
            List<LocalDate> attendanceDates) {

        super(firstName, lastName, socialNumber,
                birthDate, gender, baseSalary);

        this.attendanceDates = attendanceDates == null
                ? List.of()
                : List.copyOf(attendanceDates);
    }

    @Override
    public BigDecimal computeSalary(Date referenceDate) {

        if (referenceDate == null) {
            throw new DomainValidationException(
                    "salary.referenceDate.required");
        }

        LocalDate reference = referenceDate.toInstant()
                .atZone(java.time.ZoneId.systemDefault())
                .toLocalDate();

        YearMonth payrollMonth = YearMonth.from(reference)
                .minusMonths(1);

        Set<LocalDate> weekendAttendances = new HashSet<>();

        for (LocalDate attendanceDate : attendanceDates) {

            boolean isPayrollMonth =
                    YearMonth.from(attendanceDate).equals(payrollMonth);

            boolean isWeekend =
                    attendanceDate.getDayOfWeek() == DayOfWeek.SATURDAY
                    || attendanceDate.getDayOfWeek() == DayOfWeek.SUNDAY;

            if (isPayrollMonth && isWeekend) {
                weekendAttendances.add(attendanceDate);
            }
        }

        return WEEKEND_ATTENDANCE_PAYMENT
                .multiply(BigDecimal.valueOf(weekendAttendances.size()));
    }
}
