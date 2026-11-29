package br.com.cristiano.api.domain.exception;

public class ConflictException extends RuntimeException {

    private final String code;
    private final java.util.Map<String, String> details;

    public ConflictException(String message, String code) {
        this(message, code, java.util.Map.of());
    }

    /** {@code details}: campos adicionais (texto) devolvidos no corpo da resposta 409, ao lado de error/message/code. */
    public ConflictException(String message, String code, java.util.Map<String, String> details) {
        super(message);
        this.code = code;
        this.details = details == null ? java.util.Map.of() : java.util.Map.copyOf(details);
    }

    public java.util.Map<String, String> getDetails() {
        return details;
    }

    public String getCode() {
        return code;
    }
}
