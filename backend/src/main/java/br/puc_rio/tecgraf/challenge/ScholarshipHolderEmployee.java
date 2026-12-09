package br.puc_rio.tecgraf.challenge;

import java.math.BigDecimal;
import java.util.Date;
import java.time.LocalDate;
import java.util.List;

public class ScholarshipHolderEmployee extends AttendanceBasedEmployee {

    public ScholarshipHolderEmployee(
            String firstName,
            String lastName,
            String socialNumber,
            Date birthDate,
            Gender gender,
            BigDecimal baseSalary,
            List<LocalDate> attendanceDates) {

        super(firstName, lastName, socialNumber,
                birthDate, gender, baseSalary, attendanceDates);
    }
}
