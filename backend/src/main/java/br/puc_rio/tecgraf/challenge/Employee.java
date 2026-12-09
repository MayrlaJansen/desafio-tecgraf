package br.puc_rio.tecgraf.challenge;

import java.math.BigDecimal;
import java.util.Date;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;

import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;

public abstract class Employee {

    private final String firstName;
    private final String lastName;
    private final String socialNumber;
    private final Date birthDate;
    private final Gender gender;
    private final BigDecimal baseSalary;

    public Employee(
            String firstName,
            String lastName,
            String socialNumber,
            Date birthDate,
            Gender gender,
            BigDecimal baseSalary) {

        if (firstName == null || firstName.isBlank()) {
            throw new DomainValidationException("employee.firstName.required");
        }

        if (lastName == null || lastName.isBlank()) {
            throw new DomainValidationException("employee.lastName.required");
        }

        if (socialNumber == null || !socialNumber.matches("\\d{11}")) {
            throw new DomainValidationException("employee.cpf.invalid");
        }

        if (birthDate == null || birthDate.after(new Date())) {
            throw new DomainValidationException("employee.birthDate.invalid");
        }

        if (gender == null) {
            throw new DomainValidationException("employee.gender.required");
        }

        if (baseSalary == null || baseSalary.compareTo(BigDecimal.ZERO) < 0) {
            throw new DomainValidationException("employee.baseSalary.invalid");
        }

        this.firstName = firstName;
        this.lastName = lastName;
        this.socialNumber = socialNumber;
        this.birthDate = new Date(birthDate.getTime());
        this.gender = gender;
        this.baseSalary = baseSalary;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getSocialNumber() {
        return socialNumber;
    }

    public Date getBirthDate() {
        return new Date(birthDate.getTime());
    }

    public Gender getGender() {
        return gender;
    }

    public BigDecimal getBaseSalary() {
        return baseSalary;
    }

    protected BigDecimal calculateAgeBonus(Date referenceDate) {

        LocalDate birth = getBirthDate().toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate();

        LocalDate reference = referenceDate.toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate();

        int age = Period.between(birth, reference).getYears();

        boolean eligible = (getGender() == Gender.MALE && age > 65)
                || (getGender() == Gender.FEMALE && age > 60);

        if (!eligible) {
            return BigDecimal.ZERO;
        }

        return getBaseSalary()
                .multiply(new BigDecimal("0.03"));
    }

    public abstract BigDecimal computeSalary(Date referenceDate);
}
