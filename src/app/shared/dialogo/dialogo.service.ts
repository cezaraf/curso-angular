import { Service } from '@angular/core';
import { BootboxButton, BootboxStatic } from './bootbox.types';
import {
  OpcoesAlerta,
  OpcoesConfirmacao,
  OpcoesDialogo,
  OpcoesPrompt,
  TamanhoDialogo,
  TipoDialogo,
  VarianteBotaoDialogo,
} from './dialogo.model';

@Service()
export class DialogoService {
  private configurado = false;

  alertar(opcoes: string | OpcoesAlerta): Promise<void> {
    const config: OpcoesAlerta = typeof opcoes === 'string' ? { mensagem: opcoes } : opcoes;
    const bootbox = this.obterBootbox();

    if (!bootbox) {
      window.alert(config.mensagem);
      return Promise.resolve();
    }

    const tipo: TipoDialogo = config.tipo ?? 'info';

    return new Promise<void>((resolve) => {
      bootbox.alert({
        title: config.titulo ?? this.obterTituloPadrao(tipo),
        message: this.prepararMensagem(config.mensagem, config.permitirHtml),
        className: this.montarClasseDialogo(tipo),
        size: this.mapearTamanho(config.tamanho),
        centerVertical: true,
        buttons: {
          ok: {
            label: config.textoOk ?? 'OK',
            className: this.mapearVarianteBotao(tipo === 'erro' || tipo === 'perigo' ? 'perigo' : 'primario'),
          },
        },
        callback: () => resolve(),
      });
    });
  }

  sucesso(mensagem: string, titulo = 'Sucesso'): Promise<void> {
    return this.alertar({
      titulo,
      mensagem,
      tipo: 'sucesso',
    });
  }

  erro(mensagem: string, titulo = 'Erro'): Promise<void> {
    return this.alertar({
      titulo,
      mensagem: mensagem || 'Ocorreu um erro inesperado.',
      tipo: 'erro',
    });
  }

  confirmar(opcoes: string | OpcoesConfirmacao): Promise<boolean> {
    const config: OpcoesConfirmacao = typeof opcoes === 'string' ? { mensagem: opcoes } : opcoes;
    const bootbox = this.obterBootbox();

    if (!bootbox) {
      return Promise.resolve(window.confirm(config.mensagem));
    }

    const tipo: TipoDialogo = config.tipo ?? 'info';
    const varianteConfirmar: VarianteBotaoDialogo =
      config.varianteConfirmar ?? (tipo === 'perigo' || tipo === 'erro' ? 'perigo' : 'primario');

    return new Promise<boolean>((resolve) => {
      bootbox.confirm({
        title: config.titulo ?? 'Confirmação',
        message: this.prepararMensagem(config.mensagem, config.permitirHtml),
        className: this.montarClasseDialogo(tipo),
        size: this.mapearTamanho(config.tamanho),
        centerVertical: true,
        buttons: {
          cancel: {
            label: config.textoCancelar ?? 'Cancelar',
            className: this.mapearVarianteBotao('secundario'),
          },
          confirm: {
            label: config.textoConfirmar ?? 'Confirmar',
            className: this.mapearVarianteBotao(varianteConfirmar),
          },
        },
        callback: (confirmado: boolean) => resolve(Boolean(confirmado)),
      });
    });
  }

  prompt(opcoes: string | OpcoesPrompt): Promise<string | null> {
    const config: OpcoesPrompt = typeof opcoes === 'string' ? { titulo: opcoes } : opcoes;
    const bootbox = this.obterBootbox();

    if (!bootbox) {
      return Promise.resolve(
        window.prompt(config.mensagem ?? config.titulo ?? '', config.valorInicial ?? ''),
      );
    }

    return new Promise<string | null>((resolve) => {
      bootbox.prompt({
        title: config.titulo ?? 'Informar valor',
        message: config.mensagem ? this.prepararMensagem(config.mensagem, false) : undefined,
        value: config.valorInicial,
        inputType: config.tipoInput ?? 'text',
        inputOptions: config.opcoesInput?.map((opcao) => ({
          text: opcao.texto,
          value: opcao.valor,
        })),
        placeholder: config.placeholder,
        required: config.obrigatorio,
        className: this.montarClasseDialogo('info'),
        size: this.mapearTamanho(config.tamanho),
        centerVertical: true,
        buttons: {
          cancel: {
            label: config.textoCancelar ?? 'Cancelar',
            className: this.mapearVarianteBotao('secundario'),
          },
          confirm: {
            label: config.textoConfirmar ?? 'Confirmar',
            className: this.mapearVarianteBotao('primario'),
          },
        },
        callback: (resultado) => {
          if (resultado === null || resultado === undefined) {
            resolve(null);
            return;
          }
          resolve(Array.isArray(resultado) ? resultado.join(',') : resultado);
        },
      });
    });
  }

  abrir(opcoes: OpcoesDialogo): void {
    const bootbox = this.obterBootbox();
    if (!bootbox) {
      window.alert(opcoes.mensagem);
      return;
    }

    const tipo: TipoDialogo = opcoes.tipo ?? 'info';
    const botoes: Record<string, BootboxButton> | undefined = opcoes.botoes?.length
      ? opcoes.botoes.reduce<Record<string, BootboxButton>>((acc, botao) => {
          acc[botao.chave] = {
            label: botao.rotulo,
            className: this.mapearVarianteBotao(botao.variante ?? 'secundario'),
            callback: botao.aoClicar,
          };
          return acc;
        }, {})
      : undefined;

    bootbox.dialog({
      title: opcoes.titulo,
      message: this.prepararMensagem(opcoes.mensagem, opcoes.permitirHtml),
      className: this.montarClasseDialogo(tipo),
      size: this.mapearTamanho(opcoes.tamanho),
      closeButton: opcoes.fechavel ?? true,
      onEscape: opcoes.fechavel ?? true,
      centerVertical: true,
      buttons: botoes,
    });
  }

  fecharTodos(): void {
    this.obterBootbox()?.hideAll();
  }

  private obterBootbox(): BootboxStatic | null {
    if (typeof window === 'undefined' || !window.bootbox) {
      return null;
    }

    if (!this.configurado) {
      window.bootbox.setDefaults({
        locale: 'pt-BR',
        backdrop: 'static',
        animate: true,
        centerVertical: true,
      });
      this.configurado = true;
    }

    return window.bootbox;
  }

  private montarClasseDialogo(tipo: TipoDialogo): string {
    return `neovita-dialogo neovita-dialogo-${tipo}`;
  }

  private obterTituloPadrao(tipo: TipoDialogo): string {
    switch (tipo) {
      case 'sucesso':
        return 'Sucesso';
      case 'aviso':
        return 'Atenção';
      case 'erro':
      case 'perigo':
        return 'Erro';
      default:
        return 'Aviso';
    }
  }

  private mapearVarianteBotao(variante: VarianteBotaoDialogo): string {
    switch (variante) {
      case 'primario':
        return 'btn-primario';
      case 'perigo':
        return 'btn-perigo';
      default:
        return 'btn-secundario';
    }
  }

  private mapearTamanho(tamanho?: TamanhoDialogo): 'sm' | 'lg' | 'xl' | undefined {
    if (!tamanho || tamanho === 'md') {
      return undefined;
    }
    return tamanho;
  }

  private prepararMensagem(mensagem: string, permitirHtml = false): string {
    if (permitirHtml) {
      return mensagem;
    }
    return mensagem
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
      .replaceAll('\n', '<br>');
  }
}
