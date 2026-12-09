package br.puc_rio.tecgraf.challenge;

import br.puc_rio.tecgraf.challenge.exception.DomainValidationException;

public enum Gender {

    MALE("M"),
    FEMALE("F"),
    NON_BINARY("N");

    private final String code;

    Gender(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public static Gender fromCode(String code) {

        if (code == null || code.isBlank()) {
            throw new DomainValidationException(
                "employee.gender.required"
            );
        }

        for (Gender gender : values()) {
            if (gender.code.equalsIgnoreCase(code)) {
                return gender;
            }
        }

        throw new DomainValidationException(
            "employee.gender.invalid"
        );
    }
}
