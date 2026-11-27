import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {map, Observable} from 'rxjs';
import {Page, Pageable, PAGEABLE_DEFAULT, TipoExame} from '../../dto/dto';

@Service()
export class TipoExameService {
  private client: HttpClient = inject(HttpClient);

  listar(pageable: Pageable = PAGEABLE_DEFAULT): Observable<Page<TipoExame>> {
    return this.client.get<Page<TipoExame>>(`${environment.apiUrlBase}/api/v1/tipo-exame`, {params: (pageable as any)})
      .pipe(
        map(response => response)
      )
  }
}
