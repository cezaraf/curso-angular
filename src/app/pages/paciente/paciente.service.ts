import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Page,
  Pageable,
  PAGEABLE_DEFAULT,
  Paciente,
  PacienteCreateRequest,
  PacienteFiltro,
  PacienteUpdateRequest,
  Sexo,
} from '../../dto/dto';
import { extrairMensagemErro } from '../../shared/mensagem.util';
import { limparParametrosFiltro, tratarErroPdf } from '../../shared/pdf.util';

@Service()
export class PacienteService {
  private client: HttpClient = inject(HttpClient);

  get(id: string): Observable<Paciente> {
    return this.client.get<Paciente>(`${environment.apiUrlBase}/api/v1/paciente/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  listar(
    pageable: Pageable = PAGEABLE_DEFAULT,
    filtro: PacienteFiltro = {},
  ): Observable<Page<Paciente>> {
    const params: any = { ...pageable, ...filtro };
    return this.client
      .get<Page<Paciente>>(`${environment.apiUrlBase}/api/v1/paciente`, { params })
      .pipe(map((response) => response));
  }

  salvar(modelo: Paciente): Observable<Paciente> {
    if (modelo.id) {
      const payload: PacienteUpdateRequest = {
        nome: modelo.nome,
        dataNascimento: modelo.dataNascimento,
        sexo: modelo.sexo as Sexo,
      };
      return this.client
        .patch<Paciente>(`${environment.apiUrlBase}/api/v1/paciente/${modelo.id}`, payload)
        .pipe(
          map((response) => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError);
          }),
        );
    } else {
      const payload: PacienteCreateRequest = {
        nome: modelo.nome,
        cpf: modelo.cpf,
        dataNascimento: modelo.dataNascimento,
        sexo: modelo.sexo as Sexo,
      };
      return this.client
        .post<Paciente>(`${environment.apiUrlBase}/api/v1/paciente`, payload)
        .pipe(
          map((response) => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError);
          }),
        );
    }
  }

  excluir(id: string) {
    return this.client.delete(`${environment.apiUrlBase}/api/v1/paciente/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  gerarRelatorioListagem(filtro: PacienteFiltro = {}): Observable<Blob> {
    const params = limparParametrosFiltro(filtro);
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/paciente/relatorio`, {
        params,
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }

  gerarRelatorioDetalhe(id: string): Observable<Blob> {
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/paciente/${id}/relatorio`, {
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }
}
