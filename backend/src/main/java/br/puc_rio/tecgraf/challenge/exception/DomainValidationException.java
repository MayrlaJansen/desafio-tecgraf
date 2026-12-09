package br.puc_rio.tecgraf.challenge.exception;

public class DomainValidationException extends RuntimeException {

    private final String code;

    public DomainValidationException(String code) {
        super(code);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
