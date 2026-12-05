import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Exame,
  ExameFiltro,
  ExameRequest,
  Page,
  Pageable,
  PAGEABLE_DEFAULT,
} from '../../dto/dto';
import { extrairMensagemErro } from '../../shared/mensagem.util';
import { limparParametrosFiltro, tratarErroPdf } from '../../shared/pdf.util';

@Service()
export class ExameService {
  private client: HttpClient = inject(HttpClient);

  get(id: string): Observable<Exame> {
    return this.client.get<Exame>(`${environment.apiUrlBase}/api/v1/exame/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  listar(pageable: Pageable = PAGEABLE_DEFAULT, filtro: ExameFiltro = {}): Observable<Page<Exame>> {
    const params: any = { ...pageable, ...filtro };
    return this.client
      .get<Page<Exame>>(`${environment.apiUrlBase}/api/v1/exame`, { params })
      .pipe(map((response) => response));
  }

  salvar(modelo: Exame): Observable<Exame> {
    const payload: ExameRequest = {
      nome: modelo.nome,
      descricao: modelo.descricao,
      tipoExame: modelo.tipoExame,
    };

    if (modelo.id) {
      return this.client
        .patch<Exame>(`${environment.apiUrlBase}/api/v1/exame/${modelo.id}`, payload)
        .pipe(
          map((response) => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError);
          }),
        );
    } else {
      return this.client.post<Exame>(`${environment.apiUrlBase}/api/v1/exame`, payload).pipe(
        map((response) => response),
        catchError((httpError) => {
          throw extrairMensagemErro(httpError);
        }),
      );
    }
  }

  excluir(id: string) {
    return this.client.delete(`${environment.apiUrlBase}/api/v1/exame/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  gerarRelatorioListagem(filtro: ExameFiltro = {}): Observable<Blob> {
    const params = limparParametrosFiltro(filtro);
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/exame/relatorio`, {
        params,
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }

  gerarRelatorioDetalhe(id: string): Observable<Blob> {
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/exame/${id}/relatorio`, {
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }
}
