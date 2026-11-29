/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 *
 * Baseado em: br.com.cristiano.api.application.common.ApiExceptionHandler.
 * Mantido o padrão de tratamento centralizado: exceções de domínio e de requisição viram respostas HTTP
 * com corpo JSON padronizado ("error" e "message"), sem expor detalhes internos nos erros 500, e a
 * contenção de bloqueio no banco vira 409 com mensagem de nova tentativa.
 * Removidos os tratadores de cobrança, comunicação, autenticação global e limites de plano.
 * Também foi removido o registro do cabeçalho de identificação do estabelecimento nos logs de erro, e a
 * mensagem de formato inválido não repete mais o valor recebido (no original, ela o inclui).
 */
package br.com.cristiano.api.application.common;

import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.databind.exc.InvalidFormatException;

import br.com.cristiano.api.domain.exception.ConflictException;
import jakarta.persistence.LockTimeoutException;
import jakarta.persistence.PessimisticLockException;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class ApiExceptionHandler {

	private static final Logger LOG = LoggerFactory.getLogger(ApiExceptionHandler.class);
	private static final String INTERNAL_ERROR_MESSAGE = "Erro interno. Tente novamente mais tarde.";
	private static final String BUSY_MESSAGE = "Agenda ocupada no momento, tente novamente.";

	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> handleResponseStatusException(ResponseStatusException ex, HttpServletRequest request) {
		if (isLockContention(ex)) return handleLockContention(ex);
		HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
		logError(status, ex, request);
		// O erro 500 esconde detalhes internos; os demais mantêm a mensagem pensada para o usuário.
		String reason = status == HttpStatus.INTERNAL_SERVER_ERROR ? INTERNAL_ERROR_MESSAGE
				: ex.getReason() != null ? ex.getReason() : status.getReasonPhrase();
		Map<String, String> body = new HashMap<>();
		body.put("error", reason);
		body.put("message", reason);
		putRequestId(body);
		return ResponseEntity.status(status).body(body);
	}

	@ExceptionHandler(ConflictException.class)
	public ResponseEntity<Map<String, String>> handleConflictException(ConflictException ex) {
		LOG.warn("API:conflict | requestId={} | code={} | message={}", org.slf4j.MDC.get("requestId"), ex.getCode(), ex.getMessage());
		Map<String, String> body = new HashMap<>();
		body.put("error", ex.getMessage());
		body.put("message", ex.getMessage());
		body.put("code", ex.getCode());
		ex.getDetails().forEach(body::putIfAbsent);
		putRequestId(body);
		return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
	}

	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<Map<String, String>> handleMethodNotSupported(HttpRequestMethodNotSupportedException ex) {
		return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED)
				.header(org.springframework.http.HttpHeaders.ALLOW,
						ex.getSupportedMethods() == null ? new String[0] : ex.getSupportedMethods())
				.body(Map.of("error", "Método não permitido."));
	}

	@ExceptionHandler(HttpMediaTypeNotSupportedException.class)
	public ResponseEntity<Map<String, String>> handleMediaTypeNotSupported(HttpMediaTypeNotSupportedException ex) {
		return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
				.header(org.springframework.http.HttpHeaders.ACCEPT, org.springframework.http.MediaType.toString(ex.getSupportedMediaTypes()))
				.body(Map.of("error", "Tipo de mídia não suportado."));
	}

	@ExceptionHandler(MissingServletRequestParameterException.class)
	public ResponseEntity<Map<String, String>> handleMissingServletRequestParameterException(MissingServletRequestParameterException ex) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Parametro obrigatorio ausente: " + ex.getParameterName()));
	}

	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<Map<String, String>> handleMethodArgumentTypeMismatchException(MethodArgumentTypeMismatchException ex) {
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Parametro invalido: " + ex.getName()));
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, String>> handleHttpMessageNotReadableException(HttpMessageNotReadableException ex) {
		if (ex.getCause() instanceof InvalidFormatException ife && !ife.getPath().isEmpty()) {
			String field = ife.getPath().stream()
					.map(ref -> ref.getFieldName())
					.filter(Objects::nonNull)
					.collect(Collectors.joining("."));
			String message = field.isBlank()
					? "Corpo da requisicao invalido."
					: field + " possui formato invalido.";
			Map<String, String> body = new HashMap<>();
			body.put("message", message);
			body.put("error", message);
			if (!field.isBlank()) body.put("field", field);
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
		}
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Corpo da requisicao invalido."));
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleGenericException(Exception ex, HttpServletRequest request) {
		if (isLockContention(ex)) return handleLockContention(ex);
		logError(HttpStatus.INTERNAL_SERVER_ERROR, ex, request);
		Map<String, String> body = new HashMap<>();
		body.put("error", INTERNAL_ERROR_MESSAGE);
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
	}

	/** Contenção de bloqueio no banco: o cliente pode simplesmente tentar de novo. */
	@ExceptionHandler({PessimisticLockingFailureException.class, PessimisticLockException.class, LockTimeoutException.class})
	public ResponseEntity<Map<String, String>> handleLockContention(Exception ex) {
		return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
				"error", BUSY_MESSAGE,
				"message", BUSY_MESSAGE));
	}

	private boolean isLockContention(Throwable failure) {
		for (Throwable cause = failure; cause != null; cause = cause.getCause()) {
			if (cause instanceof PessimisticLockingFailureException || cause instanceof PessimisticLockException
					|| cause instanceof LockTimeoutException) return true;
			if (cause instanceof SQLException sql) {
				for (SQLException current = sql; current != null; current = current.getNextException()) {
					// 1205 e 1213: tempo de espera excedido e deadlock no MySQL; 40001: falha de serialização.
					if (current.getErrorCode() == 1205 || current.getErrorCode() == 1213
							|| "40001".equals(current.getSQLState())) return true;
				}
			}
		}
		return false;
	}

	/** Código de suporte para localizar a requisição no log. */
	private static void putRequestId(Map<String, String> body) {
		String id = org.slf4j.MDC.get("requestId");
		if (id != null) body.put("requestId", id);
	}

	private void logError(HttpStatus status, Exception ex, HttpServletRequest request) {
		if (status != HttpStatus.BAD_REQUEST
				&& status != HttpStatus.UNAUTHORIZED
				&& status != HttpStatus.FORBIDDEN
				&& !status.is5xxServerError()) {
			return;
		}
		String uri = request != null ? request.getRequestURI() : null;
		if (status.is5xxServerError()) {
			LOG.error("API:error | requestId={} | uri={} | status={} | exception={} | message={}",
					org.slf4j.MDC.get("requestId"), uri, status.value(), ex.getClass().getName(), ex.getMessage(), ex);
		} else {
			LOG.error("API:error | requestId={} | uri={} | status={} | exception={} | message={}",
					org.slf4j.MDC.get("requestId"), uri, status.value(), ex.getClass().getName(), ex.getMessage());
		}
	}
}
