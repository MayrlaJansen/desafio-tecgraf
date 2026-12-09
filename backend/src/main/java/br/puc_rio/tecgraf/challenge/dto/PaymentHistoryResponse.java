package br.puc_rio.tecgraf.challenge.dto;

import java.math.BigDecimal;

public record PaymentHistoryResponse(
        Short month,
        Short year,
        BigDecimal payment
) {
}
