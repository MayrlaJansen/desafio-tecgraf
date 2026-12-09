package br.puc_rio.tecgraf.challenge.exception;

import java.util.Locale;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private final MessageSource messageSource;

    public GlobalExceptionHandler(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    @ExceptionHandler(DomainValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleDomainValidation(
            DomainValidationException exception) {

        Locale locale = LocaleContextHolder.getLocale();

        String message = messageSource.getMessage(
                exception.getCode(),
                null,
                locale);

        ApiErrorResponse response = new ApiErrorResponse(
                exception.getCode(),
                message);

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleResourceNotFound(
            ResourceNotFoundException exception) {

        Locale locale = LocaleContextHolder.getLocale();

        String message = messageSource.getMessage(
                exception.getCode(),
                null,
                locale);

        ApiErrorResponse response = new ApiErrorResponse(
                exception.getCode(),
                message);

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(response);
    }

}
