import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, minLength, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { Exame, TipoExame } from '../../../dto/dto';
import { ExameService } from '../exame.service';
import { TipoExameService } from '../../tipo-exame/tipo-exame.service';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-exame-formulario',
  styleUrl: './exame-formulario.component.css',
  templateUrl: './exame-formulario.component.html',
})
export class ExameFormularioComponent implements OnInit {
  private service = inject(ExameService);
  private tipoExameService = inject(TipoExameService);
  private router = inject(Router);
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  readonly tiposExame = signal<TipoExame[]>([]);

  readonly modelo = signal<Exame>({
    id: '',
    nome: '',
    descricao: '',
    tipoExame: '',
  });

  readonly formulario = form(this.modelo, (path) => {
    required(path.nome, {
      message: 'O nome é obrigatório',
    });
    minLength(path.nome, 3, {
      message: 'O nome tem que ter, no mínimo, 3 caracteres',
    });
    maxLength(path.nome, 20, {
      message: 'O nome tem que ter, no máximo, 20 caracteres',
    });
    required(path.tipoExame, {
      message: 'O tipo de exame é obrigatório',
    });
    required(path.descricao, {
      message: 'A descrição é obrigatória',
    });
    maxLength(path.descricao, 1000, {
      message: 'A descrição precisa ter, no máximo, 1000 caracteres',
    });
  });

  async enviar($event: SubmitEvent) {
    $event.preventDefault();

    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar salvamento',
      mensagem: 'Você deseja realmente salvar esse exame?',
      textoConfirmar: 'Salvar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.service.salvar(this.modelo()).subscribe({
        next: () => {
          this.router.navigate(['/exame']);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }

  async ngOnInit(): Promise<void> {
    const exameId = this.activatedRoute.snapshot.params['id'];

    this.cabecalhoService.definir({
      titulo: exameId ? 'Edição de exame' : 'Cadastro de exame',
      subtitulo: exameId
        ? 'Atualize os dados do exame selecionado'
        : 'Preencha os campos abaixo para cadastrar um novo exame',
      acoes: [
        {
          rotulo: 'Voltar',
          icone: 'arrow_back',
          rota: '/exame',
          variante: 'secundario',
        },
      ],
    });

    try {
      const paginaTipos = await lastValueFrom(
        this.tipoExameService.listar({ page: 0, size: 1000, sort: 'nome,asc' }),
      );
      const listaTipos = paginaTipos.content ?? [];
      this.tiposExame.set(listaTipos);

      if (exameId) {
        const exame = await lastValueFrom(this.service.get(exameId));
        let tipoEncontrado = listaTipos.find(
          (tipo) => tipo.id === exame.tipoExame || tipo.nome === exame.tipoExame,
        );

        if (!tipoEncontrado && exame.tipoExame) {
          const buscaTipo = await lastValueFrom(
            this.tipoExameService.listar({ page: 0, size: 50 }, { nome: exame.tipoExame }),
          );
          tipoEncontrado = buscaTipo.content.find((tipo) => tipo.nome === exame.tipoExame);
          if (tipoEncontrado) {
            this.tiposExame.update((atuais) => [...atuais, tipoEncontrado!]);
          }
        }

        this.modelo.set({
          id: exame.id,
          nome: exame.nome,
          descricao: exame.descricao,
          tipoExame: tipoEncontrado?.id ?? '',
        });
      }
    } catch (mensagemErro: any) {
      this.dialogo.erro(typeof mensagemErro === 'string' ? mensagemErro : 'Erro ao carregar dados do exame.');
    }
  }
}
