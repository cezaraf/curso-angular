import { Component, inject, OnInit, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  maxLength,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Paciente } from '../../../dto/dto';
import { PacienteService } from '../paciente.service';
import { CabecalhoService } from '../../../layout/cabecalho.service';
import { DialogoService } from '../../../shared/dialogo/dialogo.service';

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-paciente-formulario',
  styleUrl: './paciente-formulario.component.css',
  templateUrl: './paciente-formulario.component.html',
})
export class PacienteFormularioComponent implements OnInit {
  private service = inject(PacienteService);
  private router = inject(Router);
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);
  private dialogo: DialogoService = inject(DialogoService);

  readonly ehEdicao = signal<boolean>(false);
  protected readonly hojeIso = this.obterDataLocalIso(new Date());

  readonly modelo = signal<Paciente>({
    id: '',
    nome: '',
    cpf: '',
    dataNascimento: '',
    sexo: '',
  });

  readonly formulario = form(this.modelo, (path) => {
    required(path.nome, {
      message: 'O nome é obrigatório',
    });
    minLength(path.nome, 3, {
      message: 'O nome tem que ter, no mínimo, 3 caracteres',
    });
    maxLength(path.nome, 100, {
      message: 'O nome tem que ter, no máximo, 100 caracteres',
    });
    disabled(path.cpf, {
      when: () => this.ehEdicao(),
    });
    required(path.cpf, {
      message: 'O CPF é obrigatório',
    });
    maxLength(path.cpf, 11, {
      message: 'O CPF precisa ter 11 dígitos numéricos',
    });
    pattern(path.cpf, /^\d{11}$/, {
      message: 'O CPF precisa ter 11 dígitos numéricos',
    });
    required(path.dataNascimento, {
      message: 'A data de nascimento é obrigatória',
    });
    validate(path.dataNascimento, ({ value }) => {
      const data = value();
      if (data && data >= this.hojeIso) {
        return {
          kind: 'dataPassada',
          message: 'A data de nascimento deve ser anterior à data atual',
        };
      }
      return undefined;
    });
    required(path.sexo, {
      message: 'O sexo é obrigatório',
    });
  });

  async enviar($event: SubmitEvent) {
    $event.preventDefault();

    const confirmado = await this.dialogo.confirmar({
      titulo: 'Confirmar salvamento',
      mensagem: 'Você deseja realmente salvar esse paciente?',
      textoConfirmar: 'Salvar',
      textoCancelar: 'Cancelar',
    });

    if (confirmado) {
      this.service.salvar(this.modelo()).subscribe({
        next: () => {
          this.router.navigate(['/paciente']);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }

  ngOnInit(): void {
    const pacienteId = this.activatedRoute.snapshot.params['id'];
    this.ehEdicao.set(Boolean(pacienteId));

    this.cabecalhoService.definir({
      titulo: pacienteId ? 'Edição de paciente' : 'Cadastro de paciente',
      subtitulo: pacienteId
        ? 'Atualize os dados do paciente selecionado'
        : 'Preencha os campos abaixo para cadastrar um novo paciente',
      acoes: [
        {
          rotulo: 'Voltar',
          icone: 'arrow_back',
          rota: '/paciente',
          variante: 'secundario',
        },
      ],
    });

    if (pacienteId) {
      this.service.get(pacienteId).subscribe({
        next: (paciente) => {
          this.modelo.update(() => paciente);
        },
        error: (mensagemErro) => {
          this.dialogo.erro(mensagemErro);
        },
      });
    }
  }

  private obterDataLocalIso(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
