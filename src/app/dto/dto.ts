export interface ItemMenu {
  rota: string;
  rotulo: string
}

export const PAGE_DEFAULT: Page<any> = {
  content: [],
  page: {
    size: 0,
    number: 0,
    totalElements: 0,
    totalPages: 0
  }
}

export interface Page<T> {
  content: Array<T>
  page: {
    size: number,
    number: number,
    totalElements: number
    totalPages: number
  }
}

export const PAGEABLE_DEFAULT: Pageable = {
  page: 0,
  size: 10
}

export interface Pageable {
  page: number
  size: number
  sort?: string
}

export interface TipoExame {
  id: string
  codigo: string
  nome: string
  descricao: string
}

export interface TipoExameFiltro {
  nome?: string | null;
  codigo?: string | null;
}

export interface Exame {
  id: string;
  nome: string;
  descricao: string;
  tipoExame: string;
}

export interface ExameRequest {
  nome: string;
  descricao: string;
  tipoExame: string;
}

export interface ExameFiltro {
  nome?: string | null;
  tipoExame?: string | null;
  tipoExameId?: string | null;
}

export type Sexo = 'MASCULINO' | 'FEMININO';

export interface Paciente {
  id: string;
  nome: string;
  cpf: string;
  dataNascimento: string;
  sexo: Sexo | '';
}

export interface PacienteCreateRequest {
  nome: string;
  cpf: string;
  dataNascimento: string;
  sexo: Sexo;
}

export interface PacienteUpdateRequest {
  nome: string;
  dataNascimento: string;
  sexo: Sexo;
}

export interface PacienteFiltro {
  nome?: string | null;
  cpf?: string | null;
  sexo?: string | null;
}

export interface Pedido {
  id: string;
  dataPedido: string;
  pacienteId: string;
  pacienteNome: string;
  exames: Record<string, string>;
}

export interface PedidoFormularioModelo {
  id: string;
  dataPedido: string;
  paciente: string;
  exames: string[];
}

export interface PedidoRequest {
  dataPedido: string;
  paciente: string;
  exames: string[];
}

export interface PedidoFiltro {
  pacienteId?: string | null;
  pacienteNome?: string | null;
  dataPedido?: string | null;
}

