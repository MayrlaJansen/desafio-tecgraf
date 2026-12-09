
package br.puc_rio.tecgraf.challenge;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.Date;

import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;

public class PermanentEmployee extends Employee {

    private static final BigDecimal BIRTHDAY_BONUS = new BigDecimal("200.00");

    private static final BigDecimal AGE_BONUS_RATE = new BigDecimal("0.03");

    public PermanentEmployee(
            String firstName,
            String lastName,
            String socialNumber,
            Date birthDate,
            Gender gender,
            BigDecimal baseSalary) {

        super(firstName, lastName, socialNumber,
                birthDate, gender, baseSalary);
    }

    @Override
    public BigDecimal computeSalary(Date referenceDate) {

        if (referenceDate == null) {
            throw new DomainValidationException(
                    "salary.referenceDate.required");
        }

        BigDecimal salary = getBaseSalary();

        LocalDate birth = getBirthDate().toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate();

        LocalDate reference = referenceDate.toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate();

        if (birth.getMonth() == reference.getMonth()) {
            salary = salary.add(BIRTHDAY_BONUS);
        }

        salary = salary.add(calculateAgeBonus(referenceDate));

        return salary.setScale(2, RoundingMode.HALF_UP);
    }

}
