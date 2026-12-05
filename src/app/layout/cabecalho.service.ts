import { computed, Service, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

export interface AcaoCabecalho {
  rotulo: string;
  icone?: string;
  rota?: string | unknown[];
  variante?: 'primario' | 'secundario';
  desabilitado?: () => boolean;
  aoClicar?: () => void;
}

export interface CabecalhoConfig {
  titulo?: string;
  subtitulo?: string;
  acoes?: AcaoCabecalho[];
}

export interface CabecalhoEstado {
  titulo: string;
  subtitulo: string;
  acoes: AcaoCabecalho[];
}

@Service()
export class CabecalhoService {
  private readonly tituloRota = signal<string>('');
  private readonly configComponente = signal<CabecalhoConfig | null>(null);

  readonly cabecalho = computed<CabecalhoEstado>(() => {
    const config = this.configComponente();
    return {
      titulo: config?.titulo ?? this.tituloRota(),
      subtitulo: config?.subtitulo ?? '',
      acoes: config?.acoes ?? [],
    };
  });

  atualizarTituloRota(rotaRaiz: ActivatedRoute): void {
    let rotaAtual: ActivatedRoute | null = rotaRaiz;
    while (rotaAtual?.firstChild) {
      rotaAtual = rotaAtual.firstChild;
    }

    const titulo = rotaAtual?.snapshot?.title;
    this.tituloRota.set(typeof titulo === 'string' ? titulo : '');
  }

  definir(config: CabecalhoConfig): void {
    this.configComponente.set(config);
  }

  limpar(): void {
    this.configComponente.set(null);
  }
}
