export type TipoDialogo = 'info' | 'sucesso' | 'aviso' | 'erro' | 'perigo';

export type TamanhoDialogo = 'sm' | 'md' | 'lg' | 'xl';

export type VarianteBotaoDialogo = 'primario' | 'secundario' | 'perigo';

export type TipoInputPrompt =
  | 'text'
  | 'textarea'
  | 'email'
  | 'number'
  | 'password'
  | 'date'
  | 'time'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'range';

export interface OpcaoInputPrompt {
  texto: string;
  valor: string;
}

export interface OpcoesAlerta {
  titulo?: string;
  mensagem: string;
  textoOk?: string;
  tipo?: TipoDialogo;
  tamanho?: TamanhoDialogo;
  permitirHtml?: boolean;
}

export interface OpcoesConfirmacao {
  titulo?: string;
  mensagem: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  tipo?: TipoDialogo;
  varianteConfirmar?: VarianteBotaoDialogo;
  tamanho?: TamanhoDialogo;
  permitirHtml?: boolean;
}

export interface OpcoesPrompt {
  titulo?: string;
  mensagem?: string;
  valorInicial?: string;
  tipoInput?: TipoInputPrompt;
  opcoesInput?: OpcaoInputPrompt[];
  placeholder?: string;
  obrigatorio?: boolean;
  textoConfirmar?: string;
  textoCancelar?: string;
  tamanho?: TamanhoDialogo;
}

export interface BotaoDialogo {
  chave: string;
  rotulo: string;
  variante?: VarianteBotaoDialogo;
  aoClicar?: () => boolean | void;
}

export interface OpcoesDialogo {
  titulo?: string;
  mensagem: string;
  tipo?: TipoDialogo;
  tamanho?: TamanhoDialogo;
  permitirHtml?: boolean;
  fechavel?: boolean;
  botoes?: BotaoDialogo[];
}
