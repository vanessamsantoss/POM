import { APIRequestContext, expect } from '@playwright/test';

export class AuthPage {
  constructor(private request: APIRequestContext) {}

  async login(email: string, senha: string) {
    return this.request.post('/api/auth/login', { data: { email, senha } });
  }

  async obterToken(email: string, senha: string): Promise<string> {
    const resposta = await this.login(email, senha);
    expect(resposta.status()).toBe(200);
    const { token } = await resposta.json();
    return token as string;
  }
}