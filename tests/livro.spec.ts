import { expect, test } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { LivrosPage, montarLivro } from '../pages/LivrosPage';
import { EmprestimosPage } from '../pages/EmprestimosPage';

test('consultar o livro 1 retorna 200, título "Dom Casmurro" e disponível', async ({ request }) => {
  const livrosPage = new LivrosPage(request);

  const resposta = await livrosPage.consultar(1);

  expect(resposta.status()).toBe(200);
  const livro = await resposta.json();
  expect(livro.titulo).toBe('Dom Casmurro');
  expect(livro.disponivel).toBe(true);
});

test('cadastrar livro sem token retorna 401 "Token não informado"', async ({ request }) => {
  const livrosPage = new LivrosPage(request);

  const resposta = await livrosPage.cadastrar(
    montarLivro({ titulo: 'Sem Token', autor: 'Ninguém', isbn: '9788500000999' }),
  );

  expect(resposta.status()).toBe(401);
  const corpo = await resposta.json();
  expect(corpo.erro).toBe('Token não informado');
});

test('emprestar "Vidas Secas" (id 4, sem exemplares) retorna 409 "Livro indisponível"', async ({ request }) => {
  const authPage = new AuthPage(request);
  const emprestimosPage = new EmprestimosPage(request);
  const token = await authPage.obterToken('leitor@biblioteca.com', 'Leitor@123');

  const resposta = await emprestimosPage.emprestar(4, token);

  expect(resposta.status()).toBe(409);
  const corpo = await resposta.json();
  expect(corpo.erro).toBe('Livro indisponível');
});

test('admin cadastra um livro e a API retorna 201 com os dados enviados e um id', async ({ request }) => {
  const authPage = new AuthPage(request);
  const livrosPage = new LivrosPage(request);
  const token = await authPage.obterToken('admin@biblioteca.com', 'Admin@123');
  const novoLivro = montarLivro({ quantidade: 4 });

  const resposta = await livrosPage.cadastrar(novoLivro, token);
  expect(resposta.status()).toBe(201);
  const criado = await resposta.json();

  try {
    expect(criado.id).toBeDefined();
    expect(criado).toMatchObject(novoLivro);
  } finally {
    await livrosPage.remover(criado.id, token);
  }
});

test('leitor não pode cadastrar livro e a API retorna 403', async ({ request }) => {
  const authPage = new AuthPage(request);
  const livrosPage = new LivrosPage(request);
  const token = await authPage.obterToken('leitor@biblioteca.com', 'Leitor@123');

  const resposta = await livrosPage.cadastrar(
    montarLivro({ titulo: 'Livro do Leitor', autor: 'Leitor Teste' }),
    token,
  );

  expect(resposta.status()).toBe(403);
  const corpo = await resposta.json();
  expect(corpo.status).toBe(403);
});