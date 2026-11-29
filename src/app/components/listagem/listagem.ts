import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Habito, StatusHabito } from '../../models/habito.model';
import { HabitoService } from '../../services/habito.service';

@Component({
  selector: 'app-listagem',
  imports: [RouterLink],
  templateUrl: './listagem.html',
  styleUrl: './listagem.css'
})
export class Listagem implements OnInit {
  private service = inject(HabitoService);

  habitos = signal<Habito[]>([]);
  carregando = signal(true);
  sucesso = signal('');
  erro = signal('');
  /** id do hábito cuja regra de negócio está em execução (evita clique duplo) */
  processandoId = signal<number | null>(null);

  ngOnInit(): void {
    // mensagem vinda do formulário após salvar (navigate com state)
    this.sucesso.set(history.state?.sucesso ?? '');
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.service.listar().subscribe({
      next: (lista) => {
        this.habitos.set(lista);
        this.carregando.set(false);
      },
      error: (e: Error) => {
        this.erro.set(e.message);
        this.carregando.set(false);
      }
    });
  }

  /** Regra de negócio: check-in diário */
  fazerCheckin(habito: Habito): void {
    this.limparMensagens();
    this.processandoId.set(habito.id!);
    this.service.executarRegra(habito.id!).subscribe({
      next: (atualizado) => {
        this.processandoId.set(null);
        this.sucesso.set(
          atualizado.conquistaAlcancada
            ? `Parabéns! A meta de "${atualizado.descricao}" foi alcançada! 🏆`
            : `Check-in registrado: ${atualizado.diasConsecutivos} de ${atualizado.metaDias} dias.`
        );
        this.carregar();
      },
      error: (e: Error) => {
        this.processandoId.set(null);
        this.erro.set(e.message);
      }
    });
  }

  excluir(habito: Habito): void {
    this.limparMensagens();
    if (!confirm(`Excluir o hábito "${habito.descricao}"?`)) {
      return;
    }
    this.service.excluir(habito.id!).subscribe({
      next: () => {
        this.sucesso.set('Hábito excluído com sucesso!');
        this.carregar();
      },
      error: (e: Error) => this.erro.set(e.message)
    });
  }

  status(h: Habito): StatusHabito {
    if (h.conquistaAlcancada) return 'CONQUISTADO';
    return h.diasConsecutivos > 0 ? 'EM ANDAMENTO' : 'NÃO INICIADO';
  }

  badgeClasse(h: Habito): string {
    switch (this.status(h)) {
      case 'CONQUISTADO': return 'badge badge-verde';
      case 'EM ANDAMENTO': return 'badge badge-amarelo';
      default: return 'badge badge-cinza';
    }
  }

  badgeIcone(h: Habito): string {
    switch (this.status(h)) {
      case 'CONQUISTADO': return '🟢';
      case 'EM ANDAMENTO': return '🟡';
      default: return '⚪';
    }
  }

  progresso(h: Habito): number {
    if (!h.metaDias || h.metaDias <= 0) return 0;
    return Math.min(100, Math.round((h.diasConsecutivos / h.metaDias) * 100));
  }

  fecharMensagens(): void {
    this.limparMensagens();
  }

  private limparMensagens(): void {
    this.sucesso.set('');
    this.erro.set('');
  }
}
