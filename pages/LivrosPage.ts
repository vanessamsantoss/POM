import { APIRequestContext } from '@playwright/test';

export type NovoLivro = {
  titulo: string;
  autor: string;
  isbn: string;
  anoPublicacao: number;
  quantidade: number;
};

export function montarLivro(dados: Partial<NovoLivro> = {}): NovoLivro {
  return {
    titulo: 'Livro de Teste Playwright',
    autor: 'Autora Teste',
    isbn: String(Date.now()),
    anoPublicacao: 2020,
    quantidade: 1,
    ...dados,
  };
}

export class LivrosPage {
  constructor(private request: APIRequestContext) {}

  private cabecalho(token?: string) {
    return token ? { Authorization: `Bearer ${token}` } : undefined;
  }

  async consultar(id: number) {
    return this.request.get(`/api/livros/${id}`);
  }

  async cadastrar(livro: NovoLivro, token?: string) {
    return this.request.post('/api/livros', {
      headers: this.cabecalho(token),
      data: livro,
    });
  }

  async remover(id: number, token: string) {
    return this.request.delete(`/api/livros/${id}`, {
      headers: this.cabecalho(token),
    });
  }
}