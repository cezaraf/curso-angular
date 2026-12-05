import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { form, FormField, minLength, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { Exame, Paciente, PedidoFormularioModelo } from '../../../dto/dto';
import { PedidoService } from '../pedido.service';
import { PacienteService } from '../../paciente/paciente.service';
import { ExameService } from '../../exame/exame.service';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-pedido-formulario',
  styleUrl: './pedido-formulario.component.css',
  templateUrl: './pedido-formulario.component.html',
})
export class PedidoFormularioComponent implements OnInit {
  private service = inject(PedidoService);
  private pacienteService = inject(PacienteService);
  private exameService = inject(ExameService);
  private router = inject(Router);
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  readonly pacientes = signal<Paciente[]>([]);
  readonly exames = signal<Exame[]>([]);
  readonly buscaExame = signal<string>('');

  readonly examesFiltrados = computed(() => {
    const termo = this.buscaExame().trim().toLowerCase();
    if (!termo) {
      return this.exames();
    }
    return this.exames().filter(
      (exame) =>
        exame.nome.toLowerCase().includes(termo) ||
        exame.tipoExame.toLowerCase().includes(termo),
    );
  });

  readonly modelo = signal<PedidoFormularioModelo>({
    id: '',
    dataPedido: this.obterDataLocalIso(new Date()),
    paciente: '',
    exames: [],
  });

  readonly formulario = form(this.modelo, (path) => {
    required(path.dataPedido, {
      message: 'A data do pedido é obrigatória',
    });
    required(path.paciente, {
      message: 'O paciente é obrigatório',
    });
    minLength(path.exames, 1, {
      message: 'Selecione ao menos um exame para o pedido',
    });
  });

  protected exameSelecionado(exameId: string): boolean {
    return this.modelo().exames.includes(exameId);
  }

  protected alternarExame(exameId: string, selecionado: boolean): void {
    this.modelo.update((atual) => {
      const lista = selecionado
        ? atual.exames.includes(exameId)
          ? atual.exames
          : [...atual.exames, exameId]
        : atual.exames.filter((id) => id !== exameId);
      return { ...atual, exames: lista };
    });
    this.formulario.exames().markAsDirty();
  }

  protected atualizarBuscaExame(valor: string): void {
    this.buscaExame.set(valor);
  }

  protected formatarCpf(cpf: string): string {
    const digitos = (cpf ?? '').replace(/\D/g, '');
    if (digitos.length !== 11) {
      return cpf;
    }
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  async enviar($event: SubmitEvent) {
    $event.preventDefault();

    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar salvamento',
      mensagem: 'Você deseja realmente salvar esse pedido?',
      textoConfirmar: 'Salvar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.service.salvar(this.modelo()).subscribe({
        next: () => {
          this.router.navigate(['/pedido']);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }

  async ngOnInit(): Promise<void> {
    const pedidoId = this.activatedRoute.snapshot.params['id'];

    this.cabecalhoService.definir({
      titulo: pedidoId ? 'Edição de pedido' : 'Cadastro de pedido',
      subtitulo: pedidoId
        ? 'Atualize os dados do pedido selecionado'
        : 'Preencha os campos abaixo para cadastrar um novo pedido',
      acoes: [
        {
          rotulo: 'Voltar',
          icone: 'arrow_back',
          rota: '/pedido',
          variante: 'secundario',
        },
      ],
    });

    try {
      const [paginaPacientes, paginaExames] = await Promise.all([
        lastValueFrom(this.pacienteService.listar({ page: 0, size: 1000, sort: 'nome,asc' })),
        lastValueFrom(this.exameService.listar({ page: 0, size: 1000, sort: 'nome,asc' })),
      ]);

      this.pacientes.set(paginaPacientes.content ?? []);
      this.exames.set(paginaExames.content ?? []);

      if (pedidoId) {
        const pedido = await lastValueFrom(this.service.get(pedidoId));
        this.modelo.set({
          id: pedido.id,
          dataPedido: pedido.dataPedido,
          paciente: pedido.pacienteId,
          exames: Object.keys(pedido.exames ?? {}),
        });
      }
    } catch (mensagemErro: any) {
      this.dialogo.erro(
        typeof mensagemErro === 'string' ? mensagemErro : 'Erro ao carregar dados do pedido.',
      );
    }
  }

  private obterDataLocalIso(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
