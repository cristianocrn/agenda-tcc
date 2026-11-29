/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 *
 * Baseado em: src/service/apiClient.ts. Mantém os verbos get, post e patch, a convenção de enviar arrays
 * como parâmetros repetidos na query e a leitura da mensagem de erro a partir do corpo JSON (aqui numa
 * forma simplificada, e com assinaturas mais simples). Este arquivo NÃO é equivalente ao cliente
 * original, que tem mais de mil linhas.
 *
 * Omitido nesta versão: identificação do estabelecimento nas requisições, gestão e renovação de sessão,
 * tratamento de sessão expirada, reautenticação, monitoramento de indisponibilidade do servidor,
 * downloads binários e registro de logs (ver documentacao/11-seguranca.md).
 */
// Endereço da API vindo da configuração do ambiente; o padrão serve apenas ao desenvolvimento local.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type QueryValue = string | number | boolean | undefined | null | Array<string | number>;
export type QueryParams = Record<string, QueryValue>;

export type RequestOptions = {
  params?: QueryParams;
  body?: unknown;
  method?: "GET" | "POST" | "PATCH";
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/** Fornecedor do token de sessão; em produção vem do armazenamento seguro do dispositivo. */
let tokenProvider: () => Promise<string | null> = async () => null;

export function setTokenProvider(provider: () => Promise<string | null>) {
  tokenProvider = provider;
}

function buildUrl(path: string, params?: QueryParams) {
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, String(item));
    } else {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function messageFrom(status: number, payload: unknown): string {
  if (payload && typeof payload === "object") {
    const record = payload as { message?: unknown; error?: unknown };
    const raw = record.message ?? record.error;
    if (typeof raw === "string" && raw.trim()) return raw;
  }
  return `Erro HTTP ${status}`;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = await tokenProvider();
  const response = await fetch(buildUrl(path, options.params), {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }
  if (!response.ok) throw new ApiError(response.status, messageFrom(response.status, payload), payload);
  return payload as T;
}

export function get<T>(path: string, params?: QueryParams) {
  return request<T>(path, { params });
}

export function post<T>(path: string, body?: unknown) {
  return request<T>(path, { method: "POST", body });
}

export function patch<T>(path: string, body?: unknown) {
  return request<T>(path, { method: "PATCH", body });
}
