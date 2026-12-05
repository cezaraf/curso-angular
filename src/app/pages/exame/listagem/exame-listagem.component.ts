import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, lastValueFrom } from 'rxjs';
import { ExameService } from '../exame.service';
import {
  Exame,
  ExameFiltro,
  Page,
  PAGE_DEFAULT,
  Pageable,
  PAGEABLE_DEFAULT,
} from '../../../dto/dto';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';
import { abrirPdfEmNovaAba } from '../../../shared/pdf.util';

@Component({
  imports: [],
  selector: 'app-exame-listagem',
  styleUrl: './exame-listagem.component.css',
  templateUrl: './exame-listagem.component.html',
})
export class ExameListagemComponent implements OnInit {
  private router: Router = inject(Router);
  private service: ExameService = inject(ExameService);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  exames: WritableSignal<Page<Exame>> = signal(PAGE_DEFAULT);
  pageable: Pageable = { ...PAGEABLE_DEFAULT, sort: 'nome,asc' };
  filtros: ExameFiltro | any = {};
  protected gerandoPdf = signal(false);
  private timeoutId: undefined | number = undefined;

  async ngOnInit() {
    this.cabecalhoService.definir({
      titulo: 'Exames',
      subtitulo: 'Consulte, filtre e gerencie os exames cadastrados',
      acoes: [
        {
          rotulo: 'Gerar PDF',
          icone: 'picture_as_pdf',
          variante: 'secundario',
          desabilitado: () => this.gerandoPdf(),
          aoClicar: () => this.gerarPdfListagem(),
        },
        {
          rotulo: 'Novo exame',
          icone: 'add',
          rota: '/exame/novo',
        },
      ],
    });

    await this.listarExames();
  }

  private async listarExames() {
    const exames$ = this.service.listar(this.pageable, this.filtros);
    const exames = await lastValueFrom(exames$);
    this.exames.update(() => exames);
  }

  protected ehParaExibirBotaoAnterior() {
    return (this.exames()?.page?.number ?? 0) <= 0;
  }

  protected async paginaAnterior() {
    this.pageable.page--;
    await this.listarExames();
  }

  protected async proximaPagina() {
    this.pageable.page++;
    await this.listarExames();
  }

  protected ehParaExibirBotaoProximo() {
    const page = this.exames()?.page;
    return !page || page.number + 1 >= page.totalPages;
  }

  protected paginaAtual(): number {
    return (this.exames()?.page?.number ?? 0) + 1;
  }

  protected totalPaginas(): number {
    return this.exames()?.page?.totalPages ?? 0;
  }

  protected totalRegistros(): number {
    return this.exames()?.page?.totalElements ?? 0;
  }

  editar(exame: Exame) {
    this.router.navigate(['/exame', exame.id], { state: exame });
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

  protected gerarPdf(exame: Exame): void {
    if (this.gerandoPdf()) {
      return;
    }
    this.gerandoPdf.set(true);
    this.service
      .gerarRelatorioDetalhe(exame.id)
      .pipe(finalize(() => this.gerandoPdf.set(false)))
      .subscribe({
        next: (blob) => abrirPdfEmNovaAba(blob),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
  }

  async excluir(exame: Exame) {
    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar exclusão',
      mensagem: `Você realmente deseja excluir o exame ${exame.nome}?`,
      textoConfirmar: 'Excluir',
      textoCancelar: 'Cancelar',
      tipo: 'perigo',
      varianteConfirmar: 'perigo',
    });

    if (confirmado) {
      this.service.excluir(exame.id).subscribe({
        next: () => this.listarExames(),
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
      await this.listarExames();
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
