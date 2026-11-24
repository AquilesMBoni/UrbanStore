// Cliente da API Spring Boot, usado tanto no servidor do Next quanto no navegador.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

/** Erro devolvido pela API: mensagem geral + mensagens por campo. */
export class ApiError extends Error {
  status: number;
  campos: Record<string, string>;

  constructor(status: number, mensagem: string, campos: Record<string, string> = {}) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

type Opcoes = Omit<RequestInit, "body"> & { body?: unknown };

export async function api<T>(caminho: string, { body, headers, ...resto }: Opcoes = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...resto,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Não foi possível falar com o servidor. Verifique se a API está rodando na porta 8080.");
  }

  if (resposta.status === 204) return undefined as T;

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ApiError(resposta.status, dados?.mensagem ?? `Erro ${resposta.status}`, dados?.campos ?? {});
  }
  return dados as T;
}
