import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Page,
  Pageable,
  PAGEABLE_DEFAULT,
  Pedido,
  PedidoFiltro,
  PedidoFormularioModelo,
  PedidoRequest,
} from '../../dto/dto';
import { extrairMensagemErro } from '../../shared/mensagem.util';
import { limparParametrosFiltro, tratarErroPdf } from '../../shared/pdf.util';

@Service()
export class PedidoService {
  private client: HttpClient = inject(HttpClient);

  get(id: string): Observable<Pedido> {
    return this.client.get<Pedido>(`${environment.apiUrlBase}/api/v1/pedido/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  listar(
    pageable: Pageable = PAGEABLE_DEFAULT,
    filtro: PedidoFiltro = {},
  ): Observable<Page<Pedido>> {
    const params: any = { ...pageable, ...filtro };
    return this.client
      .get<Page<Pedido>>(`${environment.apiUrlBase}/api/v1/pedido`, { params })
      .pipe(map((response) => response));
  }

  salvar(modelo: PedidoFormularioModelo): Observable<Pedido> {
    const payload: PedidoRequest = {
      dataPedido: modelo.dataPedido,
      paciente: modelo.paciente,
      exames: modelo.exames,
    };

    if (modelo.id) {
      return this.client
        .patch<Pedido>(`${environment.apiUrlBase}/api/v1/pedido/${modelo.id}`, payload)
        .pipe(
          map((response) => response),
          catchError((httpError) => {
            throw extrairMensagemErro(httpError);
          }),
        );
    } else {
      return this.client.post<Pedido>(`${environment.apiUrlBase}/api/v1/pedido`, payload).pipe(
        map((response) => response),
        catchError((httpError) => {
          throw extrairMensagemErro(httpError);
        }),
      );
    }
  }

  excluir(id: string) {
    return this.client.delete(`${environment.apiUrlBase}/api/v1/pedido/${id}`).pipe(
      catchError((httpError) => {
        throw extrairMensagemErro(httpError);
      }),
    );
  }

  gerarRelatorioListagem(filtro: PedidoFiltro = {}): Observable<Blob> {
    const params = limparParametrosFiltro(filtro);
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/pedido/relatorio`, {
        params,
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }

  gerarRelatorioDetalhe(id: string): Observable<Blob> {
    return this.client
      .get(`${environment.apiUrlBase}/api/v1/pedido/${id}/relatorio`, {
        responseType: 'blob',
      })
      .pipe(catchError((httpError) => tratarErroPdf(httpError)));
  }
}
