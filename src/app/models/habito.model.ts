/**
 * Espelha a classe @Entity `Habito` do Spring Boot
 * (br.com.etecmattsam.entity.Habito):
 *
 *   Long    id                  -> id?: number  (gerado pelo banco; ausente no cadastro)
 *   String  descricao           -> descricao: string
 *   Integer diasConsecutivos    -> diasConsecutivos: number
 *   Integer metaDias            -> metaDias: number
 *   boolean conquistaAlcancada  -> conquistaAlcancada: boolean
 */
export interface Habito {
  id?: number;
  descricao: string;
  diasConsecutivos: number;
  metaDias: number;
  conquistaAlcancada: boolean;
}

/** Status exibido na listagem (derivado dos campos da entidade). */
export type StatusHabito = 'CONQUISTADO' | 'EM ANDAMENTO' | 'NÃO INICIADO';
