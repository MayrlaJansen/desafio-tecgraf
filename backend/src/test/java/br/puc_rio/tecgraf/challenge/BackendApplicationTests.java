package br.puc_rio.tecgraf.challenge;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;

import org.junit.jupiter.api.Test;

class BackendApplicationTests {

    private Date date(int year, int month, int day) {
        return Date.from(
            LocalDate.of(year, month, day)
                .atStartOfDay(ZoneId.systemDefault())
                .toInstant()
        );
    }

    @Test
    void shouldCalculatePermanentEmployeeSalaryWithBirthdayBonus() {

        PermanentEmployee employee = new PermanentEmployee(
            "Ana",
            "Silva",
            "12345678901",
            date(1990, 4, 10),
            Gender.FEMALE,
            new BigDecimal("3000.00")
        );

        BigDecimal salary = employee.computeSalary(
            date(2026, 4, 1)
        );

        assertEquals(
            new BigDecimal("3200.00"),
            salary
        );
    }

    @Test
    void shouldCalculateFixedTermEmployeeSalaryWithoutBonus() {

        FixedTermEmployee employee = new FixedTermEmployee(
            "João",
            "Santos",
            "12345678902",
            date(1990, 1, 10),
            Gender.MALE,
            new BigDecimal("3000.00")
        );

        BigDecimal salary = employee.computeSalary(
            date(2026, 4, 1)
        );

        assertEquals(
            new BigDecimal("3000.00"),
            salary
        );
    }

    @Test
    void shouldPayFortyForEachWeekendAttendanceDay() {

        InternEmployee employee = new InternEmployee(
            "Maria",
            "Souza",
            "12345678903",
            date(2000, 1, 10),
            Gender.FEMALE,
            new BigDecimal("0.00"),
            List.of(
                LocalDate.of(2026, 3, 7),
                LocalDate.of(2026, 3, 8),
                LocalDate.of(2026, 3, 14),
                LocalDate.of(2026, 3, 16)
            )
        );

        BigDecimal salary = employee.computeSalary(
            date(2026, 4, 1)
        );

        assertEquals(
            new BigDecimal("120.00"),
            salary
        );
    }

    @Test
    void shouldNotCountDuplicateWeekendAttendanceDates() {

        ScholarshipHolderEmployee employee =
            new ScholarshipHolderEmployee(
                "Pedro",
                "Oliveira",
                "12345678904",
                date(2000, 1, 10),
                Gender.MALE,
                new BigDecimal("0.00"),
                List.of(
                    LocalDate.of(2026, 3, 7),
                    LocalDate.of(2026, 3, 7),
                    LocalDate.of(2026, 3, 8)
                )
            );

        BigDecimal salary = employee.computeSalary(
            date(2026, 4, 1)
        );

        assertEquals(
            new BigDecimal("80.00"),
            salary
        );
    }

    @Test
    void shouldIgnoreAttendanceOutsidePayrollMonth() {

        InternEmployee employee = new InternEmployee(
            "Lucas",
            "Costa",
            "12345678905",
            date(2000, 1, 10),
            Gender.MALE,
            new BigDecimal("0.00"),
            List.of(
                LocalDate.of(2026, 2, 28),
                LocalDate.of(2026, 3, 7),
                LocalDate.of(2026, 4, 4)
            )
        );

        BigDecimal salary = employee.computeSalary(
            date(2026, 4, 1)
        );

        assertEquals(
            new BigDecimal("40.00"),
            salary
        );
    }
}
