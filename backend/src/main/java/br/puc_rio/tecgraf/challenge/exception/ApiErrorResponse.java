package br.puc_rio.tecgraf.challenge.exception;

public record ApiErrorResponse(
    String code,
    String message
) {}
