export function extrairMensagemErro(httpError: any): string {
  const mensagem = httpError?.error?.mensagem;
  const erros = httpError?.error?.erros;
  if (Array.isArray(erros) && erros.length > 0) {
    const detalhes = erros
      .map((e: { mensagem?: string }) => e.mensagem)
      .filter(Boolean)
      .join('\n');
    return detalhes
      ? `${mensagem ?? 'Dados inválidos'}:\n${detalhes}`
      : (mensagem ?? 'Ocorreu um erro inesperado.');
  }
  if (!mensagem && httpError?.status === 403) {
    return 'Você não tem permissão para realizar esta operação.';
  }
  return mensagem ?? 'Ocorreu um erro inesperado.';
}

export async function extrairMensagemErroBlob(httpError: any): Promise<string> {
  if (httpError?.error instanceof Blob) {
    try {
      const texto = await httpError.error.text();
      if (texto) {
        const json = JSON.parse(texto);
        return extrairMensagemErro({ ...httpError, error: json });
      }
    } catch {
      // Corpo de erro não é JSON válido; utiliza fallback padrão.
    }
  }
  return extrairMensagemErro(httpError);
}

