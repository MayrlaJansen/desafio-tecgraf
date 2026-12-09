package br.puc_rio.tecgraf.challenge.dto;

public record ProcessPaymentResponse(
        int processedEmployees,
        Short month,
        Short year
) {}
