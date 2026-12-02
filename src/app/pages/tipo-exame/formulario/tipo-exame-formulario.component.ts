import {Component, inject, OnInit, signal} from '@angular/core';
import {TipoExame} from '../../../dto/dto';
import {form, FormField, maxLength, minLength, pattern, required} from '@angular/forms/signals';
import {TipoExameService} from '../tipo-exame.service';
import {ActivatedRoute, Router, RouterState} from '@angular/router';

@Component({
  imports: [
    FormField
  ],
  selector: 'app-cadastro',
  styleUrl: './tipo-exame-formulario.component.css',
  templateUrl: './tipo-exame-formulario.component.html',
})
export class TipoExameFormularioComponent implements OnInit {

  private service = inject(TipoExameService)
  private router = inject(Router)
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute)

  readonly modelo = signal<TipoExame>({
    id: '',
    codigo: '',
    nome: '',
    descricao: ''
  })

  readonly formulario = form(this.modelo, (path) => {
    required(path.codigo, {
      message: "O código é obrigatório"
    })
    pattern(path.codigo, new RegExp("\\d{4}"), {
      message: "O código precisa ter quatro dígitos numéricos"
    })
    required(path.nome, {
      message: "O nome é obrigatório"
    })
    minLength(path.nome, 3, {
      message: "O nome tem que ter, no mínimo, 3 caracteres"
    })
    maxLength(path.nome, 20, {
      message: "O nome tem que ter, no máximo, 20 caracteres"
    })
    maxLength(path.descricao, 2000, {
      message: "A descrição precisa ter, no máximo, 2000 caracteres"
    })
  })

  enviar($event: SubmitEvent) {
    $event.preventDefault();
    if (confirm("Você deseja realmente salvar esse tipo de exame?")) {
      this.service.salvar(this.modelo())
        .subscribe({
          next: (tipoExame) => {
            this.router.navigate(["/tipo-exame"]);
          },
          error: (mensagemErro) => {
            alert(mensagemErro)
          }
        })
    }
  }

  ngOnInit(): void {
    const tipoExameId = this.activatedRoute.snapshot.params["id"]
    if (tipoExameId) {
      this.service.get(tipoExameId)
        .subscribe({
          next: (tipoExame) => {
            this.modelo.update(() => tipoExame)
          },
          error: (mensagemErro) => {
            alert(mensagemErro)
          }
        })
    }
  }
}
