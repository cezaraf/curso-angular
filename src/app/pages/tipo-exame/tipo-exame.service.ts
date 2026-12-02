import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {catchError, map, Observable} from 'rxjs';
import {Page, Pageable, PAGEABLE_DEFAULT, TipoExame, TipoExameFiltro} from '../../dto/dto';

@Service()
export class TipoExameService {
  private client: HttpClient = inject(HttpClient);

  get(id: string) {
    return this.client.get<TipoExame>(`${environment.apiUrlBase}/api/v1/tipo-exame/${id}`)
      .pipe(
        catchError(httpError => {
          throw httpError.error.mensagem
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
            throw httpError.error.mensagem
          })
        )
    } else {
      return this.client.post<TipoExame>(`${environment.apiUrlBase}/api/v1/tipo-exame`, modelo)
        .pipe(
          map(response => response),
          catchError((httpError) => {
            throw httpError.error.mensagem
          })
        )
    }
  }

  excluir(id: string) {
    return this.client.delete(`${environment.apiUrlBase}/api/v1/tipo-exame/${id}`)
      .pipe(
        catchError(httpError => {
          throw httpError.error.mensagem
        })
      )
  }
}
