import { APIRequestContext } from '@playwright/test';

export class EmprestimosPage {
  constructor(private request: APIRequestContext) {}

  async emprestar(livroId: number, token: string) {
    return this.request.post('/api/emprestimos', {
      headers: { Authorization: `Bearer ${token}` },
      data: { livroId },
    });
  }
}