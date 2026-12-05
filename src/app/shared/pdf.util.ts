import { from, Observable, switchMap, throwError } from 'rxjs';
import { extrairMensagemErroBlob } from './mensagem.util';

export function limparParametrosFiltro(filtro: object = {}): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor !== null && valor !== undefined) {
      const texto = String(valor).trim();
      if (texto !== '') {
        params[chave] = texto;
      }
    }
  }
  return params;
}

export function abrirPdfEmNovaAba(blob: Blob): void {
  const pdfBlob =
    blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
  const url = URL.createObjectURL(pdfBlob);
  const novaAba = window.open(url, '_blank');

  if (novaAba) {
    novaAba.opener = null;
  } else {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    link.remove()
  }

  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function tratarErroPdf(httpError: unknown): Observable<never> {
  return from(extrairMensagemErroBlob(httpError)).pipe(
    switchMap((mensagem) => throwError(() => mensagem)),
  );
}
