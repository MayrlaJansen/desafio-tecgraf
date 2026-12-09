package br.puc_rio.tecgraf.challenge.dto;

import java.time.LocalDate;

public record ProcessPaymentRequest(
        LocalDate referenceDate
) {}
