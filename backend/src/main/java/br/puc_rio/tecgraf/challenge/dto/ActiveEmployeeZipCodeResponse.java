package br.puc_rio.tecgraf.challenge.dto;

public record ActiveEmployeeZipCodeResponse(
        String employeeName,
        String zipCode,
        String address
) {}