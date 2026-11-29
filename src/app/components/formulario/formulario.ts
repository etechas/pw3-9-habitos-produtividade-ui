import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Habito } from '../../models/habito.model';
import { HabitoService } from '../../services/habito.service';

@Component({
  selector: 'app-formulario',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario.html',
  styleUrl: './formulario.css'
})
export class Formulario implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(HabitoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  /** null = inclusão; número = edição */
  id: number | null = null;
  original: Habito | null = null; // usado também no template

  erro = signal('');
  salvando = signal(false);

  /** Opções do select (atalho para preencher a meta) */
  readonly metasSugeridas = [7, 14, 21, 30, 66, 90];

  form = this.fb.nonNullable.group({
    descricao: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
    metaDias: [7, [Validators.required, Validators.min(1), Validators.max(3650)]],
    metaSugerida: ['7'] // controle auxiliar: não é enviado ao backend
  });

  get modoEdicao(): boolean {
    return this.id !== null;
  }

  ngOnInit(): void {
    // mantém o select sincronizado quando o usuário digita a meta
    this.form.controls.metaDias.valueChanges.subscribe((valor) => {
      const texto = String(valor);
      const existe = this.metasSugeridas.map(String).includes(texto);
      this.form.controls.metaSugerida.setValue(existe ? texto : '', { emitEvent: false });
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.service.buscarPorId(this.id).subscribe({
        next: (h) => {
          this.original = h;
          this.form.patchValue({ descricao: h.descricao, metaDias: h.metaDias });
        },
        error: (e: Error) => this.erro.set(e.message)
      });
    }
  }

  aplicarMetaSugerida(): void {
    const valor = this.form.controls.metaSugerida.value;
    if (valor) {
      this.form.controls.metaDias.setValue(Number(valor));
      this.form.controls.metaDias.markAsDirty();
    }
  }

  /** Campo inválido e já "tocado" -> mostra a mensagem de erro */
  invalido(campo: 'descricao' | 'metaDias'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  salvar(): void {
    this.erro.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { descricao, metaDias } = this.form.getRawValue();
    const dados: Habito = {
      ...(this.original ?? { diasConsecutivos: 0, conquistaAlcancada: false }),
      descricao,
      metaDias
    };

    this.salvando.set(true);
    const requisicao = this.id !== null
      ? this.service.atualizar(this.id, dados)
      : this.service.cadastrar(dados);

    requisicao.subscribe({
      next: () => {
        const sucesso = this.modoEdicao
          ? 'Hábito atualizado com sucesso!'
          : 'Hábito cadastrado com sucesso!';
        this.router.navigate(['/habitos'], { state: { sucesso } });
      },
      error: (e: Error) => {
        this.salvando.set(false);
        this.erro.set(e.message);
      }
    });
  }
}
