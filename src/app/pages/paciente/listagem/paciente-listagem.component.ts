import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, lastValueFrom } from 'rxjs';
import { PacienteService } from '../paciente.service';
import {
  Page,
  PAGE_DEFAULT,
  Pageable,
  PAGEABLE_DEFAULT,
  Paciente,
  PacienteFiltro,
  Sexo,
} from '../../../dto/dto';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';
import { abrirPdfEmNovaAba } from '../../../shared/pdf.util';

@Component({
  imports: [],
  selector: 'app-paciente-listagem',
  styleUrl: './paciente-listagem.component.css',
  templateUrl: './paciente-listagem.component.html',
})
export class PacienteListagemComponent implements OnInit {
  private router: Router = inject(Router);
  private service: PacienteService = inject(PacienteService);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  pacientes: WritableSignal<Page<Paciente>> = signal(PAGE_DEFAULT);
  pageable: Pageable = { ...PAGEABLE_DEFAULT, sort: 'nome,asc' };
  filtros: PacienteFiltro | any = {};
  protected gerandoPdf = signal(false);
  private timeoutId: undefined | number = undefined;

  async ngOnInit() {
    this.cabecalhoService.definir({
      titulo: 'Pacientes',
      subtitulo: 'Consulte, filtre e gerencie os pacientes cadastrados',
      acoes: [
        {
          rotulo: 'Gerar PDF',
          icone: 'picture_as_pdf',
          variante: 'secundario',
          desabilitado: () => this.gerandoPdf(),
          aoClicar: () => this.gerarPdfListagem(),
        },
        {
          rotulo: 'Novo paciente',
          icone: 'add',
          rota: '/paciente/novo',
        },
      ],
    });

    await this.listarPacientes();
  }

  private async listarPacientes() {
    const pacientes$ = this.service.listar(this.pageable, this.filtros);
    const pacientes = await lastValueFrom(pacientes$);
    this.pacientes.update(() => pacientes);
  }

  protected ehParaExibirBotaoAnterior() {
    return (this.pacientes()?.page?.number ?? 0) <= 0;
  }

  protected async paginaAnterior() {
    this.pageable.page--;
    await this.listarPacientes();
  }

  protected async proximaPagina() {
    this.pageable.page++;
    await this.listarPacientes();
  }

  protected ehParaExibirBotaoProximo() {
    const page = this.pacientes()?.page;
    return !page || page.number + 1 >= page.totalPages;
  }

  protected paginaAtual(): number {
    return (this.pacientes()?.page?.number ?? 0) + 1;
  }

  protected totalPaginas(): number {
    return this.pacientes()?.page?.totalPages ?? 0;
  }

  protected totalRegistros(): number {
    return this.pacientes()?.page?.totalElements ?? 0;
  }

  protected formatarCpf(cpf: string): string {
    const digitos = (cpf ?? '').replace(/\D/g, '');
    if (digitos.length !== 11) {
      return cpf;
    }
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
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

  protected formatarSexo(sexo: Sexo | ''): string {
    switch (sexo) {
      case 'MASCULINO':
        return 'Masculino';
      case 'FEMININO':
        return 'Feminino';
      default:
        return '';
    }
  }

  editar(paciente: Paciente) {
    this.router.navigate(['/paciente', paciente.id], { state: paciente });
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

  protected gerarPdf(paciente: Paciente): void {
    if (this.gerandoPdf()) {
      return;
    }
    this.gerandoPdf.set(true);
    this.service
      .gerarRelatorioDetalhe(paciente.id)
      .pipe(finalize(() => this.gerandoPdf.set(false)))
      .subscribe({
        next: (blob) => abrirPdfEmNovaAba(blob),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
  }

  async excluir(paciente: Paciente) {
    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar exclusão',
      mensagem: `Você realmente deseja excluir o paciente ${paciente.nome}?`,
      textoConfirmar: 'Excluir',
      textoCancelar: 'Cancelar',
      tipo: 'perigo',
      varianteConfirmar: 'perigo',
    });

    if (confirmado) {
      this.service.excluir(paciente.id).subscribe({
        next: () => this.listarPacientes(),
        error: (mensagemErro) => this.dialogo.erro(mensagemErro),
      });
    }
  }

  protected async filtrar(campo: string, input: HTMLInputElement) {
    this.debounce(async () => {
      const valor = campo === 'cpf' ? input.value.replace(/\D/g, '') : input.value;
      if (valor === '') {
        delete this.filtros[campo];
      } else {
        this.filtros[campo] = valor;
      }
      this.pageable.page = 0;
      await this.listarPacientes();
    })();
  }

  protected async filtrarSelect(campo: string, select: HTMLSelectElement) {
    if (select.value === '') {
      delete this.filtros[campo];
    } else {
      this.filtros[campo] = select.value;
    }
    this.pageable.page = 0;
    await this.listarPacientes();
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
