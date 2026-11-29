import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Habito } from '../models/habito.model';

@Injectable({ providedIn: 'root' })
export class HabitoService {
  private http = inject(HttpClient);
  private readonly api = 'http://localhost:8080/api/habitos';

  /** GET /api/habitos */
  listar(): Observable<Habito[]> {
    return this.http.get<Habito[]>(this.api).pipe(catchError(this.tratarErro));
  }

  /** GET /api/habitos/{id} */
  buscarPorId(id: number): Observable<Habito> {
    return this.http.get<Habito>(`${this.api}/${id}`).pipe(catchError(this.tratarErro));
  }

  /** POST /api/habitos */
  cadastrar(habito: Habito): Observable<Habito> {
    return this.http.post<Habito>(this.api, habito).pipe(catchError(this.tratarErro));
  }

  /** PUT /api/habitos/{id} */
  atualizar(id: number, habito: Habito): Observable<Habito> {
    return this.http.put<Habito>(`${this.api}/${id}`, habito).pipe(catchError(this.tratarErro));
  }

  /** DELETE /api/habitos/{id} */
  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`).pipe(catchError(this.tratarErro));
  }

  /**
   * Regra de negócio: check-in diário -> POST /api/habitos/{id}/checkin
   * O backend incrementa `diasConsecutivos` e marca `conquistaAlcancada`
   * quando a meta é atingida. `params` é enviado como corpo da requisição
   * (o endpoint atual não exige nenhum parâmetro).
   */
  executarRegra(id: number, params: Record<string, unknown> = {}): Observable<Habito> {
    return this.http
      .post<Habito>(`${this.api}/${id}/checkin`, params)
      .pipe(catchError(this.tratarErro));
  }

  /**
   * Captura qualquer HttpErrorResponse e devolve um Error com mensagem amigável,
   * pronta para ser exibida na tela pelos componentes.
   */
  private tratarErro = (err: HttpErrorResponse): Observable<never> =>
    throwError(() => new Error(mensagemAmigavel(err)));
}

/** Converte o erro HTTP em uma mensagem legível para o usuário. */
function mensagemAmigavel(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Erro: não foi possível conectar ao servidor. Verifique se o backend está em execução.';
  }

  // Mensagem enviada pelo backend (ex.: exceção da regra de negócio)
  const doBackend: string | undefined =
    typeof err.error === 'string' && err.error.trim()
      ? err.error
      : err.error?.detail || err.error?.message;

  switch (err.status) {
    case 400:
      return comPrefixo(doBackend) ?? 'Erro: requisição inválida. Confira os dados informados.';
    case 409:
      return comPrefixo(doBackend) ?? 'Erro: a operação entra em conflito com uma regra de negócio.';
    case 404:
      return comPrefixo(doBackend) ?? 'Erro: hábito não encontrado.';
    default:
      return err.status >= 500
        ? 'Erro: falha interna no servidor. Tente novamente em instantes.'
        : comPrefixo(doBackend) ?? 'Erro: ocorreu um problema inesperado.';
  }
}

function comPrefixo(msg?: string): string | undefined {
  if (!msg) {
    return undefined;
  }
  return /^erro/i.test(msg) ? msg : `Erro: ${msg}`;
}
