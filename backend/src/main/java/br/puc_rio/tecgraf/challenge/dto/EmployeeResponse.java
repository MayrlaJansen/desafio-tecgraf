package br.puc_rio.tecgraf.challenge.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EmployeeResponse(
        String cpf,
        String firstName,
        String lastName,
        LocalDate birthDate,
        String gender,
        boolean active,
        BigDecimal baseSalary,
        String address,
        String type
) {}
