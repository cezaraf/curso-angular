import { Component, inject, OnInit, signal } from '@angular/core';
import { TipoExame } from '../../../dto/dto';
import { form, FormField, maxLength, minLength, pattern, required } from '@angular/forms/signals';
import { TipoExameService } from '../tipo-exame.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-cadastro',
  styleUrl: './tipo-exame-formulario.component.css',
  templateUrl: './tipo-exame-formulario.component.html',
})
export class TipoExameFormularioComponent implements OnInit {
  private service = inject(TipoExameService);
  private router = inject(Router);
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  readonly modelo = signal<TipoExame>({
    id: '',
    codigo: '',
    nome: '',
    descricao: '',
  });

  readonly formulario = form(this.modelo, (path) => {
    required(path.codigo, {
      message: 'O código é obrigatório',
    });
    pattern(path.codigo, new RegExp('\\d{4}'), {
      message: 'O código precisa ter quatro dígitos numéricos',
    });
    required(path.nome, {
      message: 'O nome é obrigatório',
    });
    minLength(path.nome, 3, {
      message: 'O nome tem que ter, no mínimo, 3 caracteres',
    });
    maxLength(path.nome, 20, {
      message: 'O nome tem que ter, no máximo, 20 caracteres',
    });
    maxLength(path.descricao, 2000, {
      message: 'A descrição precisa ter, no máximo, 2000 caracteres',
    });
  });

  async enviar($event: SubmitEvent) {
    $event.preventDefault();

    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar salvamento',
      mensagem: 'Você deseja realmente salvar esse tipo de exame?',
      textoConfirmar: 'Salvar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.service.salvar(this.modelo()).subscribe({
        next: () => {
          this.router.navigate(['/tipo-exame']);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }

  ngOnInit(): void {
    const tipoExameId = this.activatedRoute.snapshot.params['id'];

    this.cabecalhoService.definir({
      titulo: tipoExameId ? 'Edição de tipo de exame' : 'Cadastro de tipo de exame',
      subtitulo: tipoExameId
        ? 'Atualize os dados do tipo de exame selecionado'
        : 'Preencha os campos abaixo para cadastrar um novo tipo de exame',
      acoes: [
        {
          rotulo: 'Voltar',
          icone: 'arrow_back',
          rota: '/tipo-exame',
          variante: 'secundario',
        },
      ],
    });

    if (tipoExameId) {
      this.service.get(tipoExameId).subscribe({
        next: (tipoExame) => {
          this.modelo.update(() => tipoExame);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }
}
