package br.puc_rio.tecgraf.challenge.dto;

import java.math.BigDecimal;

public record PaymentExportResponse(
        String cpf,
        String firstName,
        String lastName,
        Short month,
        Short year,
        BigDecimal payment) {
}
