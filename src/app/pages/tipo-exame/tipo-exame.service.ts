import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {catchError, map, Observable} from 'rxjs';
import {Page, Pageable, PAGEABLE_DEFAULT, TipoExame, TipoExameFiltro} from '../../dto/dto';
import {extrairMensagemErro} from '../../shared/mensagem.util';
import {limparParametrosFiltro, tratarErroPdf} from '../../shared/pdf.util';

@Service()
export class TipoExameService {
  private client: HttpClient = inject(HttpClient);

  get(id: string) {
    return this.client.get<TipoExame>(`${environment.apiUrlBase}/api/v1/tipo-exame/${id}`)
      .pipe(
        catchError(httpError => {
          throw extrairMensagemErro(httpError)
        })
      )
  }

  listar(pageable: Pageable = PAGEABLE_DEFAULT, filtro: TipoExameFiltro = {}): Observable<Page<TipoExame>> {
    const params: any = { ...pageable, ...filtro }
    return this.client.get<Page<TipoExame>>(`${environment.apiUrlBase}/api/v1/tipo-exame`, {params})
      .pipe(
        map(response => response)
      )
  }

  salvar(modelo: TipoExame): Observable<TipoExame> {
    if (modelo.id) {
      return this.client.patch<TipoExame>(`${environment.apiUrlBase}/api/v1/tipo-exame/${modelo.id}`, modelo)
        .pipe(
          map(response => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError)
          })
        )
    } else {
      return this.client.post<TipoExame>(`${environment.apiUrlBase}/api/v1/tipo-exame`, modelo)
        .pipe(
          map(response => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError)
          })
        )
    }
  }

  excluir(id: string) {
    return this.client.delete(`${environment.apiUrlBase}/api/v1/tipo-exame/${id}`)
      .pipe(
        catchError(httpError => {
          throw extrairMensagemErro(httpError)
        })
      )
  }

  gerarRelatorioListagem(filtro: TipoExameFiltro = {}): Observable<Blob> {
    const params = limparParametrosFiltro(filtro);
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/tipo-exame/relatorio`, {
        params,
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }

  gerarRelatorioDetalhe(id: string): Observable<Blob> {
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/tipo-exame/${id}/relatorio`, {
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }
}
