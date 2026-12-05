import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, lastValueFrom } from 'rxjs';
import { PedidoService } from '../pedido.service';
import {
  Page,
  PAGE_DEFAULT,
  Pageable,
  PAGEABLE_DEFAULT,
  Pedido,
  PedidoFiltro,
} from '../../../dto/dto';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';
import { abrirPdfEmNovaAba } from '../../../shared/pdf.util';

@Component({
  imports: [],
  selector: 'app-pedido-listagem',
  styleUrl: './pedido-listagem.component.css',
  templateUrl: './pedido-listagem.component.html',
})
export class PedidoListagemComponent implements OnInit {
  private router: Router = inject(Router);
  private service: PedidoService = inject(PedidoService);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  pedidos: WritableSignal<Page<Pedido>> = signal(PAGE_DEFAULT);
  pageable: Pageable = { ...PAGEABLE_DEFAULT, sort: 'dataPedido,desc' };
  filtros: PedidoFiltro | any = {};
  protected gerandoPdf = signal(false);
  private timeoutId: undefined | number = undefined;

  async ngOnInit() {
    this.cabecalhoService.definir({
      titulo: 'Pedidos',
      subtitulo: 'Consulte, filtre e gerencie os pedidos de exames cadastrados',
      acoes: [
        {
          rotulo: 'Gerar PDF',
          icone: 'picture_as_pdf',
          variante: 'secundario',
          desabilitado: () => this.gerandoPdf(),
          aoClicar: () => this.gerarPdfListagem(),
        },
        {
          rotulo: 'Novo pedido',
          icone: 'add',
          rota: '/pedido/novo',
        },
      ],
    });

    await this.listarPedidos();
  }

  private async listarPedidos() {
    const pedidos$ = this.service.listar(this.pageable, this.filtros);
    const pedidos = await lastValueFrom(pedidos$);
    this.pedidos.update(() => pedidos);
  }

  protected ehParaExibirBotaoAnterior() {
    return (this.pedidos()?.page?.number ?? 0) <= 0;
  }

  protected async paginaAnterior() {
    this.pageable.page--;
    await this.listarPedidos();
  }

  protected async proximaPagina() {
    this.pageable.page++;
    await this.listarPedidos();
  }

  protected ehParaExibirBotaoProximo() {
    const page = this.pedidos()?.page;
    return !page || page.number + 1 >= page.totalPages;
  }

  protected paginaAtual(): number {
    return (this.pedidos()?.page?.number ?? 0) + 1;
  }

  protected totalPaginas(): number {
    return this.pedidos()?.page?.totalPages ?? 0;
  }

  protected totalRegistros(): number {
    return this.pedidos()?.page?.totalElements ?? 0;
  }

  protected formatarData(dataIso: string): string {
    if (!dataIso) {
      return '';
    }
    const partes = dataIso.split('-');
    if (partes.length !== 3) {
      return dataIso;
    }
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  protected listarNomesExames(pedido: Pedido): string[] {
    return Object.values(pedido.exames ?? {});
  }

  editar(pedido: Pedido) {
    this.router.navigate(['/pedido', pedido.id], { state: pedido });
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

  protected gerarPdf(pedido: Pedido): void {
    if (this.gerandoPdf()) {
      return;
    }
    this.gerandoPdf.set(true);
    this.service
      .gerarRelatorioDetalhe(pedido.id)
      .pipe(finalize(() => this.gerandoPdf.set(false)))
      .subscribe({
        next: (blob) => abrirPdfEmNovaAba(blob),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
  }

  async excluir(pedido: Pedido) {
    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar exclusão',
      mensagem: `Você realmente deseja excluir o pedido de ${pedido.pacienteNome} (${this.formatarData(pedido.dataPedido)})?`,
      textoConfirmar: 'Excluir',
      textoCancelar: 'Cancelar',
      tipo: 'perigo',
      varianteConfirmar: 'perigo',
    });

    if (confirmado) {
      this.service.excluir(pedido.id).subscribe({
        next: () => this.listarPedidos(),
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
      await this.listarPedidos();
    })();
  }

  protected async filtrarData(campo: string, input: HTMLInputElement) {
    if (input.value === '') {
      delete this.filtros[campo];
    } else {
      this.filtros[campo] = input.value;
    }
    this.pageable.page = 0;
    await this.listarPedidos();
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
