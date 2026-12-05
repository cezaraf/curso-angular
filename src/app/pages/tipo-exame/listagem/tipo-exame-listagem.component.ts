import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { TipoExameService } from '../tipo-exame.service';
import {
  Page,
  PAGE_DEFAULT,
  Pageable,
  PAGEABLE_DEFAULT,
  TipoExame,
  TipoExameFiltro,
} from '../../../dto/dto';
import { finalize, lastValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';
import { abrirPdfEmNovaAba } from '../../../shared/pdf.util';

@Component({
  imports: [],
  selector: 'app-tipo-exame',
  styleUrl: './tipo-exame-listagem.component.css',
  templateUrl: './tipo-exame-listagem.component.html',
})
export class TipoExameListagemComponent implements OnInit {
  private router: Router = inject(Router);
  private service: TipoExameService = inject(TipoExameService);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  tiposExame: WritableSignal<Page<TipoExame>> = signal(PAGE_DEFAULT);
  pageable: Pageable = { ...PAGEABLE_DEFAULT, sort: 'codigo,asc' };
  filtros: TipoExameFiltro | any = {};
  protected gerandoPdf = signal(false);
  private timeoutId: undefined | number = undefined;

  async ngOnInit() {
    this.cabecalhoService.definir({
      titulo: 'Tipos de exame',
      subtitulo: 'Consulte, filtre e gerencie os tipos de exame cadastrados',
      acoes: [
        {
          rotulo: 'Gerar PDF',
          icone: 'picture_as_pdf',
          variante: 'secundario',
          desabilitado: () => this.gerandoPdf(),
          aoClicar: () => this.gerarPdfListagem(),
        },
        {
          rotulo: 'Novo tipo de exame',
          icone: 'add',
          rota: '/tipo-exame/novo',
        },
      ],
    });

    await this.listarTiposExame();
  }

  private async listarTiposExame() {
    const tiposExame$ = this.service.listar(this.pageable, this.filtros);
    const tiposExame = await lastValueFrom(tiposExame$);
    this.tiposExame.update(() => tiposExame);
  }

  protected ehParaExibirBotaoAnterior() {
    return (this.tiposExame()?.page?.number ?? 0) <= 0;
  }

  protected async paginaAnterior() {
    this.pageable.page--;
    await this.listarTiposExame();
  }

  protected async proximaPagina() {
    this.pageable.page++;
    await this.listarTiposExame();
  }

  protected ehParaExibirBotaoProximo() {
    const page = this.tiposExame()?.page;
    return !page || page.number + 1 >= page.totalPages;
  }

  protected paginaAtual(): number {
    return (this.tiposExame()?.page?.number ?? 0) + 1;
  }

  protected totalPaginas(): number {
    return this.tiposExame()?.page?.totalPages ?? 0;
  }

  protected totalRegistros(): number {
    return this.tiposExame()?.page?.totalElements ?? 0;
  }

  editar(tipoExame: TipoExame) {
    this.router.navigate(['/tipo-exame', tipoExame.id], { state: tipoExame });
  }

  protected gerarPdfListagem(): void {
    if (this.gerandoPdf()) {
      return;
    }
    this.gerandoPdf.set(true);
    this.service
      .gerarRelatorioListagem(this.filtros)
      .pipe(finalize(() => this.gerandoPdf.set(false)))
      .subscribe({
        next: (blob) => abrirPdfEmNovaAba(blob),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
  }

  protected gerarPdf(tipoExame: TipoExame): void {
    if (this.gerandoPdf()) {
      return;
    }
    this.gerandoPdf.set(true);
    this.service
      .gerarRelatorioDetalhe(tipoExame.id)
      .pipe(finalize(() => this.gerandoPdf.set(false)))
      .subscribe({
        next: (blob) => abrirPdfEmNovaAba(blob),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
  }

  async excluir(tipoExame: TipoExame) {
    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar exclusão',
      mensagem: `Você realmente deseja excluir o tipo de exame ${tipoExame.nome}?`,
      textoConfirmar: 'Excluir',
      textoCancelar: 'Cancelar',
      tipo: 'perigo',
      varianteConfirmar: 'perigo',
    });

    if (confirmado) {
      this.service.excluir(tipoExame.id).subscribe({
        next: () => this.listarTiposExame(),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
    }
  }

  protected async filtrar(campo: string, input: HTMLInputElement) {
    this.debounce(async () => {
      if (input.value === '') {
        delete this.filtros[campo];
      } else {
        this.filtros[campo] = input.value;
      }
      this.pageable.page = 0;
      await this.listarTiposExame();
    })();
  }

  debounce(fn: () => {}, delay = 500) {
    return () => {
      clearTimeout(this.timeoutId);
      this.timeoutId = setTimeout(() => {
        fn();
      }, delay);
    };
  }
}
