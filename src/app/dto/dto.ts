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
  nome?: string | null,
  codigo?: string | null
}
